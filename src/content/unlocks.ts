import type { PomodoroType } from '../db/types';
import type { ColorTokens } from '../theme/tokens';
import { colors as defaultColors } from '../theme/tokens';

export type UnlockId = 'theme_ember' | 'mode_ritual' | 'pack_office';

export type UnlockKind = 'theme' | 'mode' | 'pack';

export type UnlockProduct = {
  id: UnlockId;
  kind: UnlockKind;
  name: string;
  description: string;
  price: number;
};

export const UNLOCKS_KEY = 'guild_unlocks';
export const ACTIVE_THEME_KEY = 'active_theme';

export const GUILD_PRODUCTS: UnlockProduct[] = [
  {
    id: 'theme_ember',
    kind: 'theme',
    name: 'Tema Brasa',
    description: 'Tons mais quentes no salão da guilda.',
    price: 180,
  },
  {
    id: 'mode_ritual',
    kind: 'mode',
    name: 'Modo Ritual',
    description: 'Preset 40 / 8 / 20 min · saque ×1.1.',
    price: 220,
  },
  {
    id: 'pack_office',
    kind: 'pack',
    name: 'Pack Distrações de Escritório',
    description: '3 inimigos + 3 itens novos no catálogo.',
    price: 350,
  },
];

export const PACK_OFFICE_ENEMY_IDS = [
  'golem_coffee',
  'hydra_meeting',
  'swarm_sticky_notes',
] as const;

export const PACK_OFFICE_ITEM_IDS = [
  'shield_calendar_block',
  'cape_hoodie_focus',
  'acc_noise_cancelling',
] as const;

const CONTENT_REQUIRES: Record<string, UnlockId> = Object.fromEntries([
  ...PACK_OFFICE_ENEMY_IDS.map((id) => [id, 'pack_office' as const]),
  ...PACK_OFFICE_ITEM_IDS.map((id) => [id, 'pack_office' as const]),
]);

export function requiresUnlock(contentId: string): UnlockId | null {
  return CONTENT_REQUIRES[contentId] ?? null;
}

export function isUnlocked(
  contentId: string,
  unlocks: ReadonlySet<string>,
): boolean {
  const need = requiresUnlock(contentId);
  if (!need) return true;
  return unlocks.has(need);
}

export function parseUnlocks(raw: string | null): Set<UnlockId> {
  if (!raw) return new Set();
  try {
    const arr = JSON.parse(raw) as string[];
    const known = new Set(GUILD_PRODUCTS.map((p) => p.id));
    return new Set(arr.filter((id): id is UnlockId => known.has(id as UnlockId)));
  } catch {
    return new Set();
  }
}

export type ThemeId = 'default' | 'ember';

export const THEME_PALETTES: Record<ThemeId, ColorTokens> = {
  default: defaultColors,
  ember: {
    ...defaultColors,
    bgDeep: '#241816',
    bgPanel: '#352820',
    bgRaised: '#4A3428',
    ink: '#F3EDE6',
    inkMuted: '#C4A990',
    accentGold: '#E8B84A',
    accentTeal: '#D4784A',
    accentCoral: '#E85A3C',
    accentSky: '#E0A070',
    timerFace: '#FBF6F0',
    borderSubtle: '#5A4030',
  },
};

export function themeIdFromUnlock(active: string | null): ThemeId {
  if (active === 'ember' || active === 'theme_ember') return 'ember';
  return 'default';
}

/** Extra timer preset unlocked via mode_ritual. */
export const RITUAL_PRESET = {
  type: 'ritual' as const satisfies PomodoroType,
  label: 'Ritual',
  focusMinutes: 40,
  shortBreakMinutes: 8,
  longBreakMinutes: 20,
  typeMod: 1.1,
};
