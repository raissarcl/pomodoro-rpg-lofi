import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as SQLite from 'expo-sqlite';
import type { ThemeId, UnlockId } from '../content/unlocks';
import {
  CONTENT_THEME_KEY,
  CONTENT_THEME_READY_KEY,
  parseContentThemeId,
  setActiveContentThemeId,
  type ContentThemeId,
} from '../content/themes';
import { colors, typography } from '../theme';
import {
  getMeta,
  loadActiveThemeId,
  loadUnlocks,
  setActiveTheme as persistActiveTheme,
  setMeta,
} from './gameActions';
import { migrateAndSeed, upsertCatalogs } from './seed';
import type {
  BestiaryEntry,
  EnemyRow,
  InventoryRow,
  ItemRow,
  MercenaryRow,
  Player,
} from './types';

type DatabaseContextValue = {
  db: SQLite.SQLiteDatabase;
  player: Player | null;
  items: ItemRow[];
  enemies: EnemyRow[];
  bestiary: BestiaryEntry[];
  inventory: InventoryRow[];
  mercenaries: MercenaryRow[];
  unlocks: ReadonlySet<UnlockId>;
  activeThemeId: ThemeId;
  setActiveThemeId: (id: ThemeId) => Promise<void>;
  contentThemeId: ContentThemeId;
  contentThemeReady: boolean;
  setContentTheme: (id: ContentThemeId) => Promise<void>;
  refresh: () => Promise<void>;
};

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [enemies, setEnemies] = useState<EnemyRow[]>([]);
  const [bestiary, setBestiary] = useState<BestiaryEntry[]>([]);
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [mercenaries, setMercenaries] = useState<MercenaryRow[]>([]);
  const [unlocks, setUnlocks] = useState<Set<UnlockId>>(new Set());
  const [activeThemeId, setActiveThemeIdState] = useState<ThemeId>('default');
  const [contentThemeId, setContentThemeIdState] = useState<ContentThemeId>('computacao');
  const [contentThemeReady, setContentThemeReady] = useState(false);

  const refresh = useCallback(async (database: SQLite.SQLiteDatabase) => {
    const playerRow = await database.getFirstAsync<{
      id: number;
      name: string;
      level: number;
      xp: number;
      gold: number;
      streak: number;
      last_active_day: string | null;
      equipped_weapon_id: string | null;
      equipped_shield_id: string | null;
      equipped_cape_id: string | null;
      equipped_accessory_id: string | null;
      active_mercenary_id: string | null;
      active_spell_id: string | null;
    }>('SELECT * FROM player WHERE id = 1');

    setPlayer(
      playerRow
        ? {
            id: playerRow.id,
            name: playerRow.name,
            level: playerRow.level,
            xp: playerRow.xp,
            gold: playerRow.gold,
            streak: playerRow.streak,
            lastActiveDay: playerRow.last_active_day,
            equippedWeaponId: playerRow.equipped_weapon_id,
            equippedShieldId: playerRow.equipped_shield_id,
            equippedCapeId: playerRow.equipped_cape_id,
            equippedAccessoryId: playerRow.equipped_accessory_id,
            activeMercenaryId: playerRow.active_mercenary_id ?? null,
            activeSpellId: playerRow.active_spell_id ?? null,
          }
        : null,
    );

    const itemRows = await database.getAllAsync<{
      id: string;
      name: string;
      slot: ItemRow['slot'];
      rarity: ItemRow['rarity'];
      price: number;
      xp_bonus_percent: number;
      gold_bonus_percent: number | null;
      event_luck: number | null;
      spell_power: number | null;
      icon_asset: string;
      layer_asset: string;
    }>('SELECT * FROM items ORDER BY price ASC');

    setItems(
      itemRows.map((row) => ({
        id: row.id,
        name: row.name,
        slot: row.slot,
        rarity: row.rarity,
        price: row.price,
        xpBonusPercent: row.xp_bonus_percent,
        goldBonusPercent: row.gold_bonus_percent ?? 0,
        eventLuck: row.event_luck ?? 0,
        spellPower: row.spell_power ?? 0,
        iconAsset: row.icon_asset,
        layerAsset: row.layer_asset,
      })),
    );

    const enemyRows = await database.getAllAsync<{
      id: string;
      name: string;
      rarity: EnemyRow['rarity'];
      gold_mod: number;
      lore: string;
      idle_asset: string;
      defeat_asset: string;
      tag_bias: EnemyRow['tagBias'];
      weights_json: string;
      special_pool: string | null;
      special_weight: number | null;
    }>('SELECT * FROM enemies ORDER BY name ASC');

    setEnemies(
      enemyRows.map((row) => ({
        id: row.id,
        name: row.name,
        rarity: row.rarity,
        goldMod: row.gold_mod,
        lore: row.lore,
        idleAsset: row.idle_asset,
        defeatAsset: row.defeat_asset,
        tagBias: row.tag_bias,
        weightsJson: row.weights_json,
        specialPool: row.special_pool,
        specialWeight: row.special_weight,
      })),
    );

    const bestiaryRows = await database.getAllAsync<{
      enemy_id: string;
      defeat_count: number;
      first_defeated_at: string | null;
    }>('SELECT * FROM bestiary');

    setBestiary(
      bestiaryRows.map((row) => ({
        enemyId: row.enemy_id,
        defeatCount: row.defeat_count,
        firstDefeatedAt: row.first_defeated_at,
      })),
    );

    const invRows = await database.getAllAsync<{ item_id: string; owned: number }>(
      'SELECT item_id, owned FROM inventory',
    );
    setInventory(invRows.map((r) => ({ itemId: r.item_id, owned: r.owned })));

    const mercRows = await database.getAllAsync<{
      id: string;
      name: string;
      cost: number;
      lore: string;
      xp_bonus_percent: number;
      gold_bonus_percent: number;
      streak_gold_min: number;
      uncommon_weight_mult: number;
    }>('SELECT * FROM mercenaries ORDER BY cost ASC');

    setMercenaries(
      mercRows.map((row) => ({
        id: row.id,
        name: row.name,
        cost: row.cost,
        lore: row.lore,
        xpBonusPercent: row.xp_bonus_percent,
        goldBonusPercent: row.gold_bonus_percent,
        streakGoldMin: row.streak_gold_min,
        uncommonWeightMult: row.uncommon_weight_mult,
      })),
    );

    setUnlocks(await loadUnlocks(database));
    setActiveThemeIdState(await loadActiveThemeId(database));

    const themeRaw = await getMeta(database, CONTENT_THEME_KEY);
    const readyRaw = await getMeta(database, CONTENT_THEME_READY_KEY);
    const parsed = parseContentThemeId(themeRaw) ?? 'computacao';
    setActiveContentThemeId(parsed);
    setContentThemeIdState(parsed);
    setContentThemeReady(readyRaw === '1');
  }, []);

  const setActiveThemeId = useCallback(
    async (id: ThemeId) => {
      if (!db) return;
      await persistActiveTheme(db, id);
      setActiveThemeIdState(id);
    },
    [db],
  );

  const setContentTheme = useCallback(
    async (id: ContentThemeId) => {
      if (!db) return;
      setActiveContentThemeId(id);
      await setMeta(db, CONTENT_THEME_KEY, id);
      await setMeta(db, CONTENT_THEME_READY_KEY, '1');
      await upsertCatalogs(db, id);
      setContentThemeIdState(id);
      setContentThemeReady(true);
      await refresh(db);
    },
    [db, refresh],
  );

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const database = await SQLite.openDatabaseAsync('guilda_do_foco.db');
        await migrateAndSeed(database);
        if (cancelled) return;
        setDb(database);
        await refresh(database);
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Falha ao abrir o banco');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const value = useMemo<DatabaseContextValue | null>(() => {
    if (!db) return null;
    return {
      db,
      player,
      items,
      enemies,
      bestiary,
      inventory,
      mercenaries,
      unlocks,
      activeThemeId,
      setActiveThemeId,
      contentThemeId,
      contentThemeReady,
      setContentTheme,
      refresh: () => refresh(db),
    };
  }, [
    db,
    player,
    items,
    enemies,
    bestiary,
    inventory,
    mercenaries,
    unlocks,
    activeThemeId,
    setActiveThemeId,
    contentThemeId,
    contentThemeReady,
    setContentTheme,
    refresh,
  ]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!ready || !value) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accentTeal} size="large" />
        <Text style={styles.loading}>Abrindo a guilda…</Text>
      </View>
    );
  }

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used within DatabaseProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  loading: {
    ...typography.body,
    color: colors.inkMuted,
  },
  error: {
    ...typography.body,
    color: colors.accentCoral,
    textAlign: 'center',
  },
});
