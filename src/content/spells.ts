import type { WorkTag } from '../db/types';

export type SpellId =
  | 'spell_focus_ward'
  | 'spell_loot_lure'
  | 'spell_xp_chant'
  | 'spell_scout_eye';

export type SpellDef = {
  id: SpellId;
  name: string;
  lore: string;
  /** Gold cost to prepare for one focus session */
  cost: number;
  tagBias: WorkTag | null;
  /** Reduces weight of bad events (0–1 scale before spellPower) */
  badWeightFactor: number;
  /** Extra gold mult on settle from spell */
  goldSettleBonus: number;
  /** Extra XP mult on settle from spell */
  xpSettleBonus: number;
  /** Multiplier for discovery / good event weights */
  discoveryWeightMult: number;
};

export const SPELLS_V1: SpellDef[] = [
  {
    id: 'spell_focus_ward',
    name: 'Guarda do Foco',
    lore: 'Afasta distrações da expedição.',
    cost: 20,
    tagBias: 'codigo',
    badWeightFactor: 0.55,
    goldSettleBonus: 0,
    xpSettleBonus: 0.02,
    discoveryWeightMult: 1,
  },
  {
    id: 'spell_loot_lure',
    name: 'Isca de Saque',
    lore: 'Atrai ouro dos eventos bons.',
    cost: 28,
    tagBias: 'trabalho',
    badWeightFactor: 1,
    goldSettleBonus: 0.08,
    xpSettleBonus: 0,
    discoveryWeightMult: 1.15,
  },
  {
    id: 'spell_xp_chant',
    name: 'Canto do XP',
    lore: 'Amplifica insights e segundo fôlego.',
    cost: 24,
    tagBias: 'estudo',
    badWeightFactor: 0.9,
    goldSettleBonus: 0,
    xpSettleBonus: 0.08,
    discoveryWeightMult: 1.1,
  },
  {
    id: 'spell_scout_eye',
    name: 'Olho do Batedor',
    lore: 'Revela atalhos e descobertas.',
    cost: 22,
    tagBias: 'leitura',
    badWeightFactor: 0.95,
    goldSettleBonus: 0.03,
    xpSettleBonus: 0.02,
    discoveryWeightMult: 1.8,
  },
];

export function getSpell(id: SpellId | null): SpellDef | null {
  if (!id) return null;
  return SPELLS_V1.find((s) => s.id === id) ?? null;
}

export function formatSpellPreview(spell: SpellDef): string {
  const parts: string[] = [];
  if (spell.badWeightFactor < 1) {
    parts.push(`−${Math.round((1 - spell.badWeightFactor) * 100)}% distrações`);
  }
  if (spell.xpSettleBonus > 0) {
    parts.push(`+${Math.round(spell.xpSettleBonus * 100)}% XP`);
  }
  if (spell.goldSettleBonus > 0) {
    parts.push(`+${Math.round(spell.goldSettleBonus * 100)}% ouro`);
  }
  if (spell.discoveryWeightMult > 1) {
    parts.push('mais descobertas');
  }
  return parts.join(' · ') || spell.lore;
}
