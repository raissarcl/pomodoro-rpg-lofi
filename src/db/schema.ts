export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS player (
  id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
  name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  gold INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  last_active_day TEXT,
  equipped_weapon_id TEXT,
  equipped_shield_id TEXT,
  equipped_cape_id TEXT,
  equipped_accessory_id TEXT,
  active_mercenary_id TEXT,
  active_spell_id TEXT
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  slot TEXT NOT NULL,
  rarity TEXT NOT NULL,
  price INTEGER NOT NULL,
  xp_bonus_percent REAL NOT NULL,
  gold_bonus_percent REAL NOT NULL DEFAULT 0,
  event_luck REAL NOT NULL DEFAULT 0,
  spell_power REAL NOT NULL DEFAULT 0,
  icon_asset TEXT NOT NULL,
  layer_asset TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory (
  item_id TEXT PRIMARY KEY NOT NULL,
  owned INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (item_id) REFERENCES items(id)
);

CREATE TABLE IF NOT EXISTS enemies (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  rarity TEXT NOT NULL,
  gold_mod REAL NOT NULL,
  lore TEXT NOT NULL,
  idle_asset TEXT NOT NULL,
  defeat_asset TEXT NOT NULL,
  tag_bias TEXT,
  weights_json TEXT NOT NULL,
  special_pool TEXT,
  special_weight INTEGER
);

CREATE TABLE IF NOT EXISTS mercenaries (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  cost INTEGER NOT NULL,
  lore TEXT NOT NULL,
  xp_bonus_percent REAL NOT NULL,
  gold_bonus_percent REAL NOT NULL,
  streak_gold_min INTEGER NOT NULL DEFAULT 0,
  uncommon_weight_mult REAL NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS bestiary (
  enemy_id TEXT PRIMARY KEY NOT NULL,
  defeat_count INTEGER NOT NULL DEFAULT 0,
  first_defeated_at TEXT,
  FOREIGN KEY (enemy_id) REFERENCES enemies(id)
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  planned_minutes INTEGER NOT NULL,
  pomodoro_type TEXT NOT NULL,
  tag TEXT NOT NULL,
  status TEXT,
  enemy_id TEXT,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  gold_earned INTEGER NOT NULL DEFAULT 0,
  background_seconds INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (enemy_id) REFERENCES enemies(id)
);
`;

export const SCHEMA_VERSION = '4';
