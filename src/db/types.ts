export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic';
export type ItemSlot = 'weapon' | 'shield' | 'cape' | 'accessory';
export type PomodoroType = 'classic' | 'deep' | 'sprint' | 'ritual' | 'custom';
export type SessionStatus = 'completed' | 'cancelled' | 'suspect';
export type WorkTag = 'estudo' | 'codigo' | 'leitura' | 'trabalho' | 'outro';

export type Player = {
  id: number;
  name: string;
  level: number;
  xp: number;
  gold: number;
  streak: number;
  lastActiveDay: string | null;
  equippedWeaponId: string | null;
  equippedShieldId: string | null;
  equippedCapeId: string | null;
  equippedAccessoryId: string | null;
  activeMercenaryId: string | null;
  activeSpellId: string | null;
};

export type ItemRow = {
  id: string;
  name: string;
  slot: ItemSlot;
  rarity: Rarity;
  price: number;
  xpBonusPercent: number;
  goldBonusPercent: number;
  eventLuck: number;
  spellPower: number;
  iconAsset: string;
  layerAsset: string;
};

export type EnemyRow = {
  id: string;
  name: string;
  rarity: Rarity;
  goldMod: number;
  lore: string;
  idleAsset: string;
  defeatAsset: string;
  tagBias: WorkTag | null;
  weightsJson: string;
  specialPool: string | null;
  specialWeight: number | null;
};

export type BestiaryEntry = {
  enemyId: string;
  defeatCount: number;
  firstDefeatedAt: string | null;
};

export type InventoryRow = {
  itemId: string;
  owned: number;
};

export type MercenaryRow = {
  id: string;
  name: string;
  cost: number;
  lore: string;
  xpBonusPercent: number;
  goldBonusPercent: number;
  streakGoldMin: number;
  uncommonWeightMult: number;
};

export type PendingLoot = {
  sessionId: number;
  status: SessionStatus;
  kind: 'victory' | 'flee';
  enemyId: string;
  xp: number;
  gold: number;
  dropItemId: string | null;
  duplicateGold: number;
  claimedXp: boolean;
  claimedGold: boolean;
  claimedDrop: boolean;
  levelsGainedPreview: number;
  eventSummary?: string | null;
  eventLines?: string[];
  disciplineApplied?: boolean;
  gearSummary?: string | null;
};
