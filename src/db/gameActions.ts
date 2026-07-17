import type { SQLiteDatabase } from 'expo-sqlite';
import {
  applyLevelUps,
  computeRewards,
  duplicateDropGold,
  effectiveMercGoldBonus,
  itemGoldBonus,
  nextStreak,
  rollDrop,
  todayKey,
} from '../domain';
import type {
  EnemyRow,
  ItemRow,
  ItemSlot,
  MercenaryRow,
  PendingLoot,
  Player,
  PomodoroType,
  SessionStatus,
  WorkTag,
} from './types';
import type { SessionEventMods } from '../content/focusEvents';
import type { SpellId } from '../content/spells';
import { getSpell } from '../content/spells';
import {
  ACTIVE_THEME_KEY,
  GUILD_PRODUCTS,
  UNLOCKS_KEY,
  isUnlocked,
  parseUnlocks,
  themeIdFromUnlock,
  type ThemeId,
  type UnlockId,
} from '../content/unlocks';
import { spellSettleBonuses } from '../domain/focusEvents';
import { itemSpellPower } from '../domain/itemBonuses';

export const PENDING_LOOT_KEY = 'pending_loot';

export type SessionInsert = {
  startedAt: string;
  plannedMinutes: number;
  pomodoroType: PomodoroType;
  tag: WorkTag;
  enemyId: string;
};

export type SoftSettleResult = {
  status: SessionStatus;
  kind: 'victory' | 'flee';
  xp: number;
  gold: number;
  droppedItem: ItemRow | null;
  duplicateGold: number;
  enemy: EnemyRow;
  pending: PendingLoot;
  levelsGainedPreview: number;
};

export async function insertSession(db: SQLiteDatabase, data: SessionInsert): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO sessions (started_at, planned_minutes, pomodoro_type, tag, enemy_id, background_seconds)
     VALUES (?, ?, ?, ?, ?, 0)`,
    [data.startedAt, data.plannedMinutes, data.pomodoroType, data.tag, data.enemyId],
  );
  return Number(result.lastInsertRowId);
}

export async function finishSession(
  db: SQLiteDatabase,
  sessionId: number,
  status: SessionStatus,
  backgroundSeconds: number,
  xp: number,
  gold: number,
): Promise<void> {
  await db.runAsync(
    `UPDATE sessions
     SET ended_at = ?, status = ?, background_seconds = ?, xp_earned = ?, gold_earned = ?
     WHERE id = ?`,
    [new Date().toISOString(), status, backgroundSeconds, xp, gold, sessionId],
  );
}

export async function getMeta(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function setMeta(db: SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [key, value]);
}

export async function clearMeta(db: SQLiteDatabase, key: string): Promise<void> {
  await db.runAsync('DELETE FROM meta WHERE key = ?', [key]);
}

export async function getLastSessionStatus(db: SQLiteDatabase): Promise<SessionStatus | null> {
  const row = await db.getFirstAsync<{ status: SessionStatus | null }>(
    `SELECT status FROM sessions WHERE status IS NOT NULL ORDER BY id DESC LIMIT 1`,
  );
  return row?.status ?? null;
}

export type OpenSessionRow = {
  id: number;
  startedAt: string;
  plannedMinutes: number;
  pomodoroType: PomodoroType;
  tag: WorkTag;
  enemyId: string;
  backgroundSeconds: number;
};

/** Focus session started but never settled (app killed mid-run). */
export async function findOpenSession(db: SQLiteDatabase): Promise<OpenSessionRow | null> {
  const row = await db.getFirstAsync<{
    id: number;
    started_at: string;
    planned_minutes: number;
    pomodoro_type: PomodoroType;
    tag: WorkTag;
    enemy_id: string | null;
    background_seconds: number;
  }>(
    `SELECT id, started_at, planned_minutes, pomodoro_type, tag, enemy_id, background_seconds
     FROM sessions WHERE status IS NULL ORDER BY id DESC LIMIT 1`,
  );
  if (!row || !row.enemy_id) return null;
  return {
    id: row.id,
    startedAt: row.started_at,
    plannedMinutes: row.planned_minutes,
    pomodoroType: row.pomodoro_type,
    tag: row.tag,
    enemyId: row.enemy_id,
    backgroundSeconds: row.background_seconds,
  };
}

function equippedIds(player: Player): string[] {
  return [
    player.equippedWeaponId,
    player.equippedShieldId,
    player.equippedCapeId,
    player.equippedAccessoryId,
  ].filter((id): id is string => Boolean(id));
}

export function itemXpBonus(player: Player, items: ItemRow[]): number {
  const ids = new Set(equippedIds(player));
  return items.filter((i) => ids.has(i.id)).reduce((sum, i) => sum + i.xpBonusPercent, 0);
}

export function equippedIdSet(player: Player): Set<string> {
  return new Set(equippedIds(player));
}

export async function loadPendingLoot(db: SQLiteDatabase): Promise<PendingLoot | null> {
  const raw = await getMeta(db, PENDING_LOOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PendingLoot;
  } catch {
    return null;
  }
}

export async function savePendingLoot(db: SQLiteDatabase, pending: PendingLoot): Promise<void> {
  await setMeta(db, PENDING_LOOT_KEY, JSON.stringify(pending));
}

/** Soft settle: session + bestiary + streak; XP/gold/drop stay pending until claim. */
export async function softSettleFocusSession(params: {
  db: SQLiteDatabase;
  sessionId: number;
  player: Player;
  items: ItemRow[];
  enemy: EnemyRow;
  mercenary: MercenaryRow | null;
  focusMinutes: number;
  pomodoroType: PomodoroType;
  backgroundSeconds: number;
  cancelled: boolean;
  eventMods?: SessionEventMods;
  preparedSpellId?: SpellId | null;
  eventSummary?: string | null;
  eventLines?: string[];
  gearSummary?: string | null;
}): Promise<SoftSettleResult> {
  const {
    db,
    sessionId,
    player,
    items,
    enemy,
    mercenary,
    focusMinutes,
    pomodoroType,
    backgroundSeconds,
    cancelled,
    eventMods,
    preparedSpellId,
    eventSummary,
    eventLines,
    gearSummary,
  } = params;

  let status: SessionStatus = cancelled ? 'cancelled' : 'completed';
  if (!cancelled && backgroundSeconds > 60) {
    status = 'suspect';
  }

  const mercXp = mercenary?.xpBonusPercent ?? 0;
  const mercGold = mercenary
    ? effectiveMercGoldBonus(
        mercenary.goldBonusPercent,
        mercenary.streakGoldMin,
        player.streak,
      )
    : 0;

  const ids = equippedIdSet(player);
  const spell = getSpell(preparedSpellId ?? null);
  const spellPower = itemSpellPower(ids, items);
  const spellBonus = spellSettleBonuses(spell, spellPower);

  const eventXpMult = (eventMods?.xpMult ?? 1) * (1 + spellBonus.xp);
  const eventGoldMult = (eventMods?.goldMult ?? 1) * (1 + spellBonus.gold);

  const discipline = (await getMeta(db, 'last_break_completed')) === '1';
  const disciplineApplied = status !== 'cancelled' && discipline;
  const rewards = computeRewards({
    focusMinutes,
    pomodoroType,
    itemXpBonus: itemXpBonus(player, items),
    itemGoldBonus: itemGoldBonus(ids, items),
    enemyGoldMod: enemy.goldMod,
    status,
    discipline: disciplineApplied,
    mercXpBonus: mercXp,
    mercGoldBonus: mercGold,
    eventXpMult,
    eventGoldMult,
  });

  let droppedItem: ItemRow | null = null;
  let duplicateGold = 0;
  let goldGain = rewards.gold;

  if (status === 'completed' || status === 'suspect') {
    if (rollDrop(pomodoroType, enemy.rarity)) {
      const unlocks = await loadUnlocks(db);
      const shopPool = items.filter(
        (i) =>
          isUnlocked(i.id, unlocks) &&
          (i.rarity === enemy.rarity || i.rarity === 'common'),
      );
      const unlockedItems = items.filter((i) => isUnlocked(i.id, unlocks));
      const pool = shopPool.length > 0 ? shopPool : unlockedItems;
      const rolled = pool[Math.floor(Math.random() * pool.length)] ?? null;
      if (rolled) {
        const owned = await db.getFirstAsync<{ owned: number }>(
          'SELECT owned FROM inventory WHERE item_id = ?',
          [rolled.id],
        );
        if (owned) {
          duplicateGold = duplicateDropGold(rolled.price);
          goldGain += duplicateGold;
        } else {
          droppedItem = rolled;
        }
      }
    }

    await db.runAsync(
      `INSERT INTO bestiary (enemy_id, defeat_count, first_defeated_at)
       VALUES (?, 1, ?)
       ON CONFLICT(enemy_id) DO UPDATE SET defeat_count = defeat_count + 1`,
      [enemy.id, new Date().toISOString()],
    );

    const day = todayKey();
    const streak = nextStreak(player.streak, player.lastActiveDay, day);
    await db.runAsync(`UPDATE player SET streak = ?, last_active_day = ? WHERE id = 1`, [
      streak,
      day,
    ]);
  }

  await finishSession(db, sessionId, status, backgroundSeconds, 0, 0);
  await clearActiveMercenary(db);
  await clearActiveSpell(db);

  if (status !== 'cancelled') {
    await setMeta(db, 'last_break_completed', '0');
    const cycleRaw = await getMeta(db, 'focus_cycle_count');
    const cycle = Number(cycleRaw ?? '0') + 1;
    await setMeta(db, 'focus_cycle_count', String(cycle));
  }

  const preview = applyLevelUps(player.level, player.xp + rewards.xp);
  const kind = cancelled ? 'flee' : 'victory';
  const pending: PendingLoot = {
    sessionId,
    status,
    kind,
    enemyId: enemy.id,
    xp: rewards.xp,
    gold: goldGain,
    dropItemId: droppedItem?.id ?? null,
    duplicateGold,
    claimedXp: rewards.xp <= 0,
    claimedGold: goldGain <= 0,
    claimedDrop: !droppedItem,
    levelsGainedPreview: preview.levelsGained,
    eventSummary: eventSummary ?? null,
    eventLines: eventLines ?? [],
    disciplineApplied,
    gearSummary: gearSummary ?? null,
  };
  await savePendingLoot(db, pending);

  return {
    status,
    kind,
    xp: rewards.xp,
    gold: goldGain,
    droppedItem,
    duplicateGold,
    enemy,
    pending,
    levelsGainedPreview: preview.levelsGained,
  };
}

export type ClaimLootResult = {
  pending: PendingLoot | null;
  levelsGained: number;
};

export async function claimLootPart(
  db: SQLiteDatabase,
  player: Player,
  items: ItemRow[],
  part: 'xp' | 'gold' | 'drop',
): Promise<ClaimLootResult> {
  const pending = await loadPendingLoot(db);
  if (!pending) return { pending: null, levelsGained: 0 };

  let levelsGained = 0;

  if (part === 'xp' && !pending.claimedXp && pending.xp > 0) {
    const leveled = applyLevelUps(player.level, player.xp + pending.xp);
    levelsGained = leveled.levelsGained;
    await db.runAsync(`UPDATE player SET level = ?, xp = ? WHERE id = 1`, [
      leveled.level,
      leveled.xp,
    ]);
    await db.runAsync(`UPDATE sessions SET xp_earned = ? WHERE id = ?`, [
      pending.xp,
      pending.sessionId,
    ]);
    pending.claimedXp = true;
  }

  if (part === 'gold' && !pending.claimedGold && pending.gold > 0) {
    await db.runAsync(`UPDATE player SET gold = gold + ? WHERE id = 1`, [pending.gold]);
    await db.runAsync(`UPDATE sessions SET gold_earned = ? WHERE id = ?`, [
      pending.gold,
      pending.sessionId,
    ]);
    pending.claimedGold = true;
  }

  if (part === 'drop' && !pending.claimedDrop && pending.dropItemId) {
    const exists = await db.getFirstAsync<{ owned: number }>(
      'SELECT owned FROM inventory WHERE item_id = ?',
      [pending.dropItemId],
    );
    if (!exists) {
      await db.runAsync('INSERT INTO inventory (item_id, owned) VALUES (?, 1)', [
        pending.dropItemId,
      ]);
    }
    pending.claimedDrop = true;
  }

  const done =
    pending.claimedXp &&
    pending.claimedGold &&
    pending.claimedDrop;

  if (done) {
    await clearMeta(db, PENDING_LOOT_KEY);
    return { pending: { ...pending }, levelsGained };
  }

  await savePendingLoot(db, pending);
  return { pending, levelsGained };
}

export async function claimAllLoot(
  db: SQLiteDatabase,
  player: Player,
  items: ItemRow[],
): Promise<{ levelsGained: number }> {
  let levelsGained = 0;
  let pending = await loadPendingLoot(db);
  if (!pending) return { levelsGained: 0 };
  if (!pending.claimedXp) {
    const res = await claimLootPart(db, player, items, 'xp');
    levelsGained += res.levelsGained;
    pending = res.pending ?? pending;
    const refreshed = await db.getFirstAsync<{ level: number; xp: number; gold: number }>(
      'SELECT level, xp, gold FROM player WHERE id = 1',
    );
    if (refreshed) {
      player = { ...player, level: refreshed.level, xp: refreshed.xp, gold: refreshed.gold };
    }
  }
  if (!pending.claimedGold) {
    pending = (await claimLootPart(db, player, items, 'gold')).pending ?? pending;
  }
  if (!pending.claimedDrop) {
    await claimLootPart(db, player, items, 'drop');
  }
  return { levelsGained };
}

export function isPendingFullyClaimed(pending: PendingLoot): boolean {
  return pending.claimedXp && pending.claimedGold && pending.claimedDrop;
}

export async function clearActiveMercenary(db: SQLiteDatabase): Promise<void> {
  await db.runAsync(`UPDATE player SET active_mercenary_id = NULL WHERE id = 1`);
}

export async function clearActiveSpell(db: SQLiteDatabase): Promise<void> {
  await db.runAsync(`UPDATE player SET active_spell_id = NULL WHERE id = 1`);
}

export async function hireMercenary(
  db: SQLiteDatabase,
  player: Player,
  merc: MercenaryRow,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (player.activeMercenaryId === merc.id) {
    return { ok: false, reason: 'Já contratado para esta expedição' };
  }
  if (player.activeMercenaryId) {
    return { ok: false, reason: 'Já há um mercenário ativo — cancele antes' };
  }
  if (player.gold < merc.cost) {
    return { ok: false, reason: 'Ouro insuficiente' };
  }
  await db.runAsync(
    `UPDATE player SET gold = gold - ?, active_mercenary_id = ? WHERE id = 1`,
    [merc.cost, merc.id],
  );
  return { ok: true };
}

export async function cancelMercenaryHire(
  db: SQLiteDatabase,
  player: Player,
  merc: MercenaryRow | null,
): Promise<void> {
  if (!player.activeMercenaryId || !merc) {
    await clearActiveMercenary(db);
    return;
  }
  await db.runAsync(
    `UPDATE player SET gold = gold + ?, active_mercenary_id = NULL WHERE id = 1`,
    [merc.cost],
  );
}

export async function prepareSpell(
  db: SQLiteDatabase,
  player: Player,
  spellId: SpellId,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const spell = getSpell(spellId);
  if (!spell) {
    return { ok: false, reason: 'Magia desconhecida' };
  }
  if (player.activeSpellId === spell.id) {
    return { ok: false, reason: 'Já preparada para esta expedição' };
  }
  if (player.activeSpellId) {
    return { ok: false, reason: 'Já há uma magia ativa — cancele antes' };
  }
  if (player.gold < spell.cost) {
    return { ok: false, reason: 'Ouro insuficiente' };
  }
  await db.runAsync(
    `UPDATE player SET gold = gold - ?, active_spell_id = ? WHERE id = 1`,
    [spell.cost, spell.id],
  );
  return { ok: true };
}

export async function cancelSpellPrep(
  db: SQLiteDatabase,
  player: Player,
): Promise<void> {
  if (!player.activeSpellId) {
    await clearActiveSpell(db);
    return;
  }
  const spell = getSpell(player.activeSpellId as SpellId);
  if (!spell) {
    await clearActiveSpell(db);
    return;
  }
  await db.runAsync(
    `UPDATE player SET gold = gold + ?, active_spell_id = NULL WHERE id = 1`,
    [spell.cost],
  );
}

export async function markBreakCompleted(db: SQLiteDatabase, completed: boolean): Promise<void> {
  await setMeta(db, 'last_break_completed', completed ? '1' : '0');
}

export async function getFocusCycleCount(db: SQLiteDatabase): Promise<number> {
  return Number((await getMeta(db, 'focus_cycle_count')) ?? '0');
}

export async function loadUnlocks(db: SQLiteDatabase): Promise<Set<UnlockId>> {
  return parseUnlocks(await getMeta(db, UNLOCKS_KEY));
}

export async function loadActiveThemeId(db: SQLiteDatabase): Promise<ThemeId> {
  return themeIdFromUnlock(await getMeta(db, ACTIVE_THEME_KEY));
}

export async function setActiveTheme(
  db: SQLiteDatabase,
  themeId: ThemeId,
): Promise<void> {
  await setMeta(db, ACTIVE_THEME_KEY, themeId);
}

export async function buyUnlock(
  db: SQLiteDatabase,
  player: Player,
  productId: UnlockId,
): Promise<{ ok: true; unlocks: Set<UnlockId> } | { ok: false; reason: string }> {
  const product = GUILD_PRODUCTS.find((p) => p.id === productId);
  if (!product) {
    return { ok: false, reason: 'Produto desconhecido' };
  }
  const unlocks = await loadUnlocks(db);
  if (unlocks.has(productId)) {
    return { ok: false, reason: 'Você já possui isto' };
  }
  if (player.gold < product.price) {
    return { ok: false, reason: 'Ouro insuficiente' };
  }

  unlocks.add(productId);
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE player SET gold = gold - ? WHERE id = 1', [product.price]);
    await setMeta(db, UNLOCKS_KEY, JSON.stringify([...unlocks]));
    if (product.kind === 'theme') {
      await setMeta(db, ACTIVE_THEME_KEY, 'ember');
    }
  });
  return { ok: true, unlocks };
}

export async function buyItem(
  db: SQLiteDatabase,
  player: Player,
  item: ItemRow,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (player.gold < item.price) {
    return { ok: false, reason: 'Ouro insuficiente' };
  }
  const owned = await db.getFirstAsync<{ owned: number }>(
    'SELECT owned FROM inventory WHERE item_id = ?',
    [item.id],
  );
  if (owned) {
    return { ok: false, reason: 'Você já tem este item' };
  }
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE player SET gold = gold - ? WHERE id = 1', [item.price]);
    await db.runAsync('INSERT INTO inventory (item_id, owned) VALUES (?, 1)', [item.id]);
  });
  return { ok: true };
}

export async function equipItem(
  db: SQLiteDatabase,
  item: ItemRow,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const owned = await db.getFirstAsync<{ owned: number }>(
    'SELECT owned FROM inventory WHERE item_id = ?',
    [item.id],
  );
  if (!owned) {
    return { ok: false, reason: 'Item não está no inventário' };
  }
  const column: Record<ItemSlot, string> = {
    weapon: 'equipped_weapon_id',
    shield: 'equipped_shield_id',
    cape: 'equipped_cape_id',
    accessory: 'equipped_accessory_id',
  };
  await db.runAsync(`UPDATE player SET ${column[item.slot]} = ? WHERE id = 1`, [item.id]);
  return { ok: true };
}

export async function unequipSlot(db: SQLiteDatabase, slot: ItemSlot): Promise<void> {
  const column: Record<ItemSlot, string> = {
    weapon: 'equipped_weapon_id',
    shield: 'equipped_shield_id',
    cape: 'equipped_cape_id',
    accessory: 'equipped_accessory_id',
  };
  await db.runAsync(`UPDATE player SET ${column[slot]} = NULL WHERE id = 1`);
}

export type WeekStats = {
  focusedMinutes: number;
  completed: number;
  cancelled: number;
  suspect: number;
  byTag: Record<string, number>;
  /** Mon→Sun focused minutes */
  byDay: number[];
  lastEnemyId: string | null;
};

export async function getWeekStats(db: SQLiteDatabase): Promise<WeekStats> {
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + mondayOffset);
  const from = monday.toISOString();

  const rows = await db.getAllAsync<{
    planned_minutes: number;
    status: SessionStatus | null;
    tag: string;
    enemy_id: string | null;
    started_at: string;
  }>(
    `SELECT planned_minutes, status, tag, enemy_id, started_at FROM sessions
     WHERE started_at >= ? AND status IS NOT NULL`,
    [from],
  );

  const byTag: Record<string, number> = {};
  const byDay = [0, 0, 0, 0, 0, 0, 0];
  let focusedMinutes = 0;
  let completed = 0;
  let cancelled = 0;
  let suspect = 0;
  let lastEnemyId: string | null = null;

  for (const row of rows) {
    if (row.status === 'completed' || row.status === 'suspect') {
      focusedMinutes += row.planned_minutes;
      if (row.status === 'completed') completed += 1;
      else suspect += 1;
      byTag[row.tag] = (byTag[row.tag] ?? 0) + row.planned_minutes;
      if (row.enemy_id) lastEnemyId = row.enemy_id;

      const started = new Date(row.started_at);
      const dow = started.getDay();
      const idx = dow === 0 ? 6 : dow - 1;
      byDay[idx] = (byDay[idx] ?? 0) + row.planned_minutes;
    } else if (row.status === 'cancelled') {
      cancelled += 1;
    }
  }

  const last = await db.getFirstAsync<{ enemy_id: string | null }>(
    `SELECT enemy_id FROM sessions
     WHERE status IN ('completed', 'suspect') AND enemy_id IS NOT NULL
     ORDER BY id DESC LIMIT 1`,
  );
  lastEnemyId = last?.enemy_id ?? lastEnemyId;

  return { focusedMinutes, completed, cancelled, suspect, byTag, byDay, lastEnemyId };
}
