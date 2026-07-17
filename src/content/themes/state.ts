import { PACK_ARQUITETURA } from './arquitetura';
import { PACK_BIOMEDICINA } from './biomedicina';
import { PACK_COMPUTACAO } from './computacao';
import { PACK_DIREITO } from './direito';
import { PACK_EDUCACAO_FISICA } from './educacao_fisica';
import { PACK_PSICOLOGIA } from './psicologia';
import type { ContentThemeId, FlavorPack } from './types';
import { isContentThemeId } from './types';
import type { WorkTag } from '../../db/types';

export type { ContentThemeId, FlavorPack } from './types';
export {
  CONTENT_THEME_IDS,
  CONTENT_THEME_KEY,
  CONTENT_THEME_READY_KEY,
  isContentThemeId,
} from './types';

const PACKS: Record<ContentThemeId, FlavorPack> = {
  computacao: PACK_COMPUTACAO,
  direito: PACK_DIREITO,
  biomedicina: PACK_BIOMEDICINA,
  educacao_fisica: PACK_EDUCACAO_FISICA,
  arquitetura: PACK_ARQUITETURA,
  psicologia: PACK_PSICOLOGIA,
};

let activeThemeId: ContentThemeId = 'computacao';

export function setActiveContentThemeId(id: ContentThemeId): void {
  activeThemeId = id;
}

export function getActiveContentThemeId(): ContentThemeId {
  return activeThemeId;
}

export function getFlavorPack(id: ContentThemeId = activeThemeId): FlavorPack {
  return PACKS[id] ?? PACK_COMPUTACAO;
}

export function parseContentThemeId(raw: string | null): ContentThemeId | null {
  if (!raw || !isContentThemeId(raw)) return null;
  return raw;
}

export function flavorEventText(
  eventId: string,
  fallback: string,
  theme: ContentThemeId = activeThemeId,
): string {
  return getFlavorPack(theme).events[eventId]?.text ?? fallback;
}

export function flavorPrepareTip(tag: WorkTag, theme: ContentThemeId = activeThemeId): string {
  return (
    getFlavorPack(theme).prepareTips[tag] ??
    'Escolha magia e mercenário que combinam com o foco.'
  );
}

export function flavorTagLabel(tag: WorkTag, theme: ContentThemeId = activeThemeId): string {
  return getFlavorPack(theme).tagLabels[tag] ?? tag;
}

export function flavorSpellFields(
  id: string,
  name: string,
  lore: string,
  theme: ContentThemeId = activeThemeId,
): { name: string; lore: string } {
  const f = getFlavorPack(theme).spells[id];
  return f ?? { name, lore };
}
