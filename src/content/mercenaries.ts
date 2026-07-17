import type { WorkTag } from '../db/types';

export type MercenarySeed = {
  id: string;
  name: string;
  cost: number;
  lore: string;
  tagBias: WorkTag | null;
  xpBonusPercent: number;
  goldBonusPercent: number;
  /** Only apply gold bonus if streak >= this (0 = always) */
  streakGoldMin: number;
  /** Multiply uncommon+ enemy weights when picking */
  uncommonWeightMult: number;
};

export const MERCENARIES_V1: MercenarySeed[] = [
  {
    id: 'merc_scribe',
    name: 'Escriba do Café',
    cost: 25,
    lore: 'Anota tudo, inclusive desculpas.',
    tagBias: 'estudo',
    xpBonusPercent: 0.08,
    goldBonusPercent: 0,
    streakGoldMin: 0,
    uncommonWeightMult: 1,
  },
  {
    id: 'merc_guard',
    name: 'Guarda do Mute',
    cost: 30,
    lore: 'Silencia o Slack por você.',
    tagBias: 'codigo',
    xpBonusPercent: 0,
    goldBonusPercent: 0.1,
    streakGoldMin: 0,
    uncommonWeightMult: 1,
  },
  {
    id: 'merc_scout',
    name: 'Batedor de Prazos',
    cost: 45,
    lore: 'Cheira deadline de longe.',
    tagBias: 'trabalho',
    xpBonusPercent: 0.06,
    goldBonusPercent: 0,
    streakGoldMin: 0,
    uncommonWeightMult: 1.2,
  },
  {
    id: 'merc_bard',
    name: 'Bardo da Sequência',
    cost: 40,
    lore: 'Só rende se você já está quente.',
    tagBias: 'outro',
    xpBonusPercent: 0,
    goldBonusPercent: 0.12,
    streakGoldMin: 3,
    uncommonWeightMult: 1,
  },
  {
    id: 'merc_librarian',
    name: 'Bibliotecária do Silêncio',
    cost: 35,
    lore: 'Guarda a quietude das páginas — e o seu foco na leitura.',
    tagBias: 'leitura',
    xpBonusPercent: 0.1,
    goldBonusPercent: 0,
    streakGoldMin: 0,
    uncommonWeightMult: 1.05,
  },
];

export function mercTagBias(id: string): WorkTag | null {
  return MERCENARIES_V1.find((m) => m.id === id)?.tagBias ?? null;
}
