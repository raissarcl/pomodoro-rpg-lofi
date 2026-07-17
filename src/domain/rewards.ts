import type { PomodoroType, Rarity, SessionStatus } from '../db/types';
import { typeModFor } from './presets';

export const XP_PER_MIN = 4;
export const GOLD_PER_MIN = 3;
export const DISCIPLINE_MULT = 1.08;
export const ITEM_XP_BONUS_CAP = 0.1;
export const BACKGROUND_SUSPECT_SECONDS = 60;

export function xpToLevel(level: number): number {
  return 100 + (level - 1) * 50;
}

export function applyLevelUps(level: number, xp: number): { level: number; xp: number; levelsGained: number } {
  let currentLevel = level;
  let currentXp = xp;
  let levelsGained = 0;
  while (currentXp >= xpToLevel(currentLevel)) {
    currentXp -= xpToLevel(currentLevel);
    currentLevel += 1;
    levelsGained += 1;
  }
  return { level: currentLevel, xp: currentXp, levelsGained };
}

export type RewardInput = {
  focusMinutes: number;
  pomodoroType: PomodoroType;
  itemXpBonus: number;
  itemGoldBonus?: number;
  enemyGoldMod: number;
  status: SessionStatus;
  discipline: boolean;
  /** Extra XP fraction from mercenary (not capped by item cap) */
  mercXpBonus?: number;
  /** Extra gold fraction from mercenary */
  mercGoldBonus?: number;
  /** Multiplier from focus events / spells (default 1) */
  eventXpMult?: number;
  eventGoldMult?: number;
};

export type RewardResult = {
  xp: number;
  gold: number;
  xpPotential: number;
  goldPotential: number;
};

export function computeRewards(input: RewardInput): RewardResult {
  const typeMod = typeModFor(input.pomodoroType);
  const itemBonus = Math.min(ITEM_XP_BONUS_CAP, Math.max(0, input.itemXpBonus));
  const itemGold = Math.max(0, input.itemGoldBonus ?? 0);
  const mercXp = Math.max(0, input.mercXpBonus ?? 0);
  const mercGold = Math.max(0, input.mercGoldBonus ?? 0);
  const eventXp = Math.max(0.5, input.eventXpMult ?? 1);
  const eventGold = Math.max(0.5, input.eventGoldMult ?? 1);
  const xpPotential = Math.floor(
    input.focusMinutes * XP_PER_MIN * typeMod * (1 + itemBonus) * (1 + mercXp) * eventXp,
  );
  const goldPotential = Math.floor(
    input.focusMinutes *
      GOLD_PER_MIN *
      typeMod *
      input.enemyGoldMod *
      (1 + mercGold) *
      (1 + itemGold) *
      eventGold,
  );
  const disciplineMult = input.discipline ? DISCIPLINE_MULT : 1;

  if (input.status === 'cancelled') {
    return {
      xp: Math.floor(xpPotential * 0.25),
      gold: 0,
      xpPotential,
      goldPotential,
    };
  }

  if (input.status === 'suspect') {
    return {
      xp: Math.floor(xpPotential * 0.5),
      gold: Math.floor(goldPotential * 0.5 * disciplineMult),
      xpPotential,
      goldPotential,
    };
  }

  return {
    xp: xpPotential,
    gold: Math.floor(goldPotential * disciplineMult),
    xpPotential,
    goldPotential,
  };
}

export function effectiveMercGoldBonus(
  goldBonusPercent: number,
  streakGoldMin: number,
  streak: number,
): number {
  if (goldBonusPercent <= 0) return 0;
  if (streakGoldMin > 0 && streak < streakGoldMin) return 0;
  return goldBonusPercent;
}

export function dropChancePercent(pomodoroType: PomodoroType, rarity: Rarity): number {
  let chance = 8;
  if (pomodoroType === 'deep') chance += 5;
  if (rarity === 'rare' || rarity === 'epic') chance += 5;
  return chance;
}

export function rollDrop(pomodoroType: PomodoroType, rarity: Rarity, rng = Math.random): boolean {
  return rng() * 100 < dropChancePercent(pomodoroType, rarity);
}

export function duplicateDropGold(price: number): number {
  return Math.floor(price * 0.3);
}

/** Local civil day YYYY-MM-DD */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function yesterdayKey(date = new Date()): string {
  const d = new Date(date);
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

export function nextStreak(
  currentStreak: number,
  lastActiveDay: string | null,
  victoryDay: string,
): number {
  if (lastActiveDay === victoryDay) {
    return Math.max(1, currentStreak || 1);
  }
  const prev = new Date(`${victoryDay}T12:00:00`);
  prev.setDate(prev.getDate() - 1);
  if (lastActiveDay === todayKey(prev)) {
    return currentStreak + 1;
  }
  return 1;
}

export function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
