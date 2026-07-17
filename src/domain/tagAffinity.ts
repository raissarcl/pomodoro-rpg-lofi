import type { WorkTag } from '../db/types';
import { flavorPrepareTip, flavorTagLabel } from '../content/themes';

export const WORK_TAG_LABELS: Record<WorkTag, string> = {
  estudo: 'Estudo',
  codigo: 'Código',
  leitura: 'Leitura',
  trabalho: 'Trabalho',
  outro: 'Outro',
};

/** Theme-aware label for chips/stats (falls back to WORK_TAG_LABELS). */
export function workTagLabel(tag: WorkTag): string {
  return flavorTagLabel(tag) || WORK_TAG_LABELS[tag];
}

/** Higher = better match for prepare sort (2 = exact bias, 1 = neutral, 0 = other bias). */
export function scoreForTag(tag: WorkTag, tagBias: WorkTag | null | undefined): number {
  if (!tagBias) return 1;
  if (tagBias === tag) return 2;
  return 0;
}

export function sortByTagAffinity<T extends { tagBias?: WorkTag | null }>(
  tag: WorkTag,
  entries: T[],
): T[] {
  return [...entries].sort(
    (a, b) => scoreForTag(tag, b.tagBias) - scoreForTag(tag, a.tagBias),
  );
}

export function prepareTipForTag(tag: WorkTag): string {
  return flavorPrepareTip(tag);
}
