import type { EnemyRow, PomodoroType, SessionStatus, WorkTag } from '../db/types';
import { isUnlocked } from '../content/unlocks';

type PickInput = {
  enemies: EnemyRow[];
  pomodoroType: PomodoroType;
  focusMinutes: number;
  tag: WorkTag;
  lastSessionStatus: SessionStatus | null;
  /** Scout: multiply uncommon/rare/epic weights */
  uncommonWeightMult?: number;
  /** Owned guild unlocks — locked pack enemies are skipped */
  unlocks?: ReadonlySet<string>;
  rng?: () => number;
};

export function pickEnemy(input: PickInput): EnemyRow {
  const rng = input.rng ?? Math.random;
  const uncommonMult = input.uncommonWeightMult ?? 1;
  const unlocks = input.unlocks ?? new Set<string>();
  const specialEligible =
    input.lastSessionStatus === 'cancelled' || input.lastSessionStatus === 'suspect';

  type Weighted = { enemy: EnemyRow; weight: number };
  const pool: Weighted[] = [];

  for (const enemy of input.enemies) {
    if (!isUnlocked(enemy.id, unlocks)) continue;
    if (enemy.specialPool === 'after_cancelled_or_suspect') {
      if (specialEligible && (enemy.specialWeight ?? 0) > 0) {
        pool.push({ enemy, weight: enemy.specialWeight ?? 0 });
      }
      continue;
    }

    let weights: Record<string, number> = {};
    try {
      weights = JSON.parse(enemy.weightsJson) as Record<string, number>;
    } catch {
      weights = {};
    }
    let weight = weights[input.pomodoroType] ?? 0;
    if (weight <= 0) continue;

    if (input.focusMinutes >= 45 && (enemy.rarity === 'rare' || enemy.rarity === 'epic')) {
      weight *= 1.5;
    }
    if (enemy.tagBias && enemy.tagBias === input.tag) {
      weight *= 1.35;
    }
    if (
      uncommonMult !== 1 &&
      (enemy.rarity === 'uncommon' || enemy.rarity === 'rare' || enemy.rarity === 'epic')
    ) {
      weight *= uncommonMult;
    }
    pool.push({ enemy, weight });
  }

  if (pool.length === 0) {
    const fallback = input.enemies.find((e) => !e.specialPool) ?? input.enemies[0];
    if (!fallback) {
      throw new Error('Nenhum inimigo no catálogo');
    }
    return fallback;
  }

  const total = pool.reduce((sum, p) => sum + p.weight, 0);
  let roll = rng() * total;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.enemy;
  }
  return pool[pool.length - 1].enemy;
}
