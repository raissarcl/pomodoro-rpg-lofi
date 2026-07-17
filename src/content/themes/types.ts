import type { WorkTag } from '../../db/types';

export type ContentThemeId =
  | 'computacao'
  | 'direito'
  | 'biomedicina'
  | 'educacao_fisica'
  | 'arquitetura'
  | 'psicologia';

export const CONTENT_THEME_KEY = 'content_theme';
export const CONTENT_THEME_READY_KEY = 'content_theme_ready';

export type FlavorPack = {
  id: ContentThemeId;
  label: string;
  blurb: string;
  enemies: Record<string, { name: string; lore: string }>;
  items: Record<string, { name: string }>;
  mercs: Record<string, { name: string; lore: string }>;
  spells: Record<string, { name: string; lore: string }>;
  events: Record<string, { text: string }>;
  /** Display labels for work tags (ids stay fixed in DB). */
  tagLabels: Record<WorkTag, string>;
  prepareTips: Record<WorkTag, string>;
  packOffice: { name: string; description: string };
};

export const CONTENT_THEME_IDS: ContentThemeId[] = [
  'computacao',
  'direito',
  'biomedicina',
  'educacao_fisica',
  'arquitetura',
  'psicologia',
];

export function isContentThemeId(v: string | null | undefined): v is ContentThemeId {
  return Boolean(v && (CONTENT_THEME_IDS as string[]).includes(v));
}
