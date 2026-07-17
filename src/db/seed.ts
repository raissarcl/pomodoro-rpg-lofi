import type { SQLiteDatabase } from 'expo-sqlite';
import {
  CONTENT_THEME_KEY,
  flavoredEnemies,
  flavoredItems,
  flavoredMercs,
  parseContentThemeId,
  setActiveContentThemeId,
  type ContentThemeId,
} from '../content/themes';
import { SCHEMA_SQL, SCHEMA_VERSION } from './schema';

async function ensurePlayerMercColumn(db: SQLiteDatabase): Promise<void> {
  const cols = await db.getAllAsync<{ name: string }>('PRAGMA table_info(player)');
  if (!cols.some((c) => c.name === 'active_mercenary_id')) {
    await db.runAsync('ALTER TABLE player ADD COLUMN active_mercenary_id TEXT');
  }
  if (!cols.some((c) => c.name === 'active_spell_id')) {
    await db.runAsync('ALTER TABLE player ADD COLUMN active_spell_id TEXT');
  }
}

async function ensureItemBonusColumns(db: SQLiteDatabase): Promise<void> {
  const cols = await db.getAllAsync<{ name: string }>('PRAGMA table_info(items)');
  const names = new Set(cols.map((c) => c.name));
  if (!names.has('gold_bonus_percent')) {
    await db.runAsync('ALTER TABLE items ADD COLUMN gold_bonus_percent REAL NOT NULL DEFAULT 0');
  }
  if (!names.has('event_luck')) {
    await db.runAsync('ALTER TABLE items ADD COLUMN event_luck REAL NOT NULL DEFAULT 0');
  }
  if (!names.has('spell_power')) {
    await db.runAsync('ALTER TABLE items ADD COLUMN spell_power REAL NOT NULL DEFAULT 0');
  }
}

export async function upsertCatalogs(
  db: SQLiteDatabase,
  themeId: ContentThemeId = 'computacao',
): Promise<void> {
  setActiveContentThemeId(themeId);
  const items = flavoredItems(themeId);
  const enemies = flavoredEnemies(themeId);
  const mercs = flavoredMercs(themeId);

  for (const item of items) {
    await db.runAsync(
      `INSERT OR REPLACE INTO items
        (id, name, slot, rarity, price, xp_bonus_percent, gold_bonus_percent, event_luck, spell_power, icon_asset, layer_asset)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.name,
        item.slot,
        item.rarity,
        item.price,
        item.xpBonusPercent,
        item.goldBonusPercent,
        item.eventLuck,
        item.spellPower,
        item.iconAsset,
        item.layerAsset,
      ],
    );
  }

  for (const enemy of enemies) {
    await db.runAsync(
      `INSERT OR REPLACE INTO enemies
        (id, name, rarity, gold_mod, lore, idle_asset, defeat_asset, tag_bias, weights_json, special_pool, special_weight)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        enemy.id,
        enemy.name,
        enemy.rarity,
        enemy.goldMod,
        enemy.lore,
        enemy.idleAsset,
        enemy.defeatAsset,
        enemy.tagBias,
        JSON.stringify(enemy.weightsByType),
        enemy.specialPool,
        enemy.specialWeight,
      ],
    );
  }

  for (const merc of mercs) {
    await db.runAsync(
      `INSERT OR REPLACE INTO mercenaries
        (id, name, cost, lore, xp_bonus_percent, gold_bonus_percent, streak_gold_min, uncommon_weight_mult)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        merc.id,
        merc.name,
        merc.cost,
        merc.lore,
        merc.xpBonusPercent,
        merc.goldBonusPercent,
        merc.streakGoldMin,
        merc.uncommonWeightMult,
      ],
    );
  }
}

export async function migrateAndSeed(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(SCHEMA_SQL);
  await ensurePlayerMercColumn(db);
  await ensureItemBonusColumns(db);

  const versionRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    ['schema_version'],
  );

  const player = await db.getFirstAsync<{ id: number }>('SELECT id FROM player WHERE id = 1');
  if (!player) {
    await db.runAsync(
      `INSERT INTO player (id, name, level, xp, gold, streak) VALUES (1, ?, 1, 0, 100, 0)`,
      ['Aventureiro'],
    );
  }

  const themeRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    [CONTENT_THEME_KEY],
  );
  const themeId = parseContentThemeId(themeRow?.value ?? null) ?? 'computacao';

  await upsertCatalogs(db, themeId);

  if (versionRow?.value !== SCHEMA_VERSION) {
    await db.runAsync(`INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', ?)`, [
      SCHEMA_VERSION,
    ]);
  }
}
