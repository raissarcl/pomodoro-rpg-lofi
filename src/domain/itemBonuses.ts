import type { ItemRow } from '../db/types';

export function formatItemBonuses(item: Pick<
  ItemRow,
  'xpBonusPercent' | 'goldBonusPercent' | 'eventLuck' | 'spellPower'
>): string {
  const parts: string[] = [];
  if (item.xpBonusPercent > 0) {
    parts.push(`+${Math.round(item.xpBonusPercent * 100)}% XP`);
  }
  if (item.goldBonusPercent > 0) {
    parts.push(`+${Math.round(item.goldBonusPercent * 100)}% ouro`);
  }
  if (item.eventLuck > 0) {
    parts.push(`+${Math.round(item.eventLuck * 100)} sorte`);
  }
  if (item.spellPower > 0) {
    parts.push(`+${Math.round(item.spellPower * 100)} magia`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Sem bônus numérico';
}

export function formatEquippedTotals(
  playerEquippedIds: Set<string>,
  items: ItemRow[],
): string {
  const xp = items
    .filter((i) => playerEquippedIds.has(i.id))
    .reduce((s, i) => s + i.xpBonusPercent, 0);
  const gold = itemGoldBonus(playerEquippedIds, items);
  const luck = itemEventLuck(playerEquippedIds, items);
  const magia = itemSpellPower(playerEquippedIds, items);
  return formatItemBonuses({
    xpBonusPercent: xp,
    goldBonusPercent: gold,
    eventLuck: luck,
    spellPower: magia,
  });
}

export function itemGoldBonus(playerEquippedIds: Set<string>, items: ItemRow[]): number {
  return items
    .filter((i) => playerEquippedIds.has(i.id))
    .reduce((sum, i) => sum + i.goldBonusPercent, 0);
}

export function itemEventLuck(playerEquippedIds: Set<string>, items: ItemRow[]): number {
  return items
    .filter((i) => playerEquippedIds.has(i.id))
    .reduce((sum, i) => sum + i.eventLuck, 0);
}

export function itemSpellPower(playerEquippedIds: Set<string>, items: ItemRow[]): number {
  return items
    .filter((i) => playerEquippedIds.has(i.id))
    .reduce((sum, i) => sum + i.spellPower, 0);
}

export function itemXpBonusSum(playerEquippedIds: Set<string>, items: ItemRow[]): number {
  return items
    .filter((i) => playerEquippedIds.has(i.id))
    .reduce((sum, i) => sum + i.xpBonusPercent, 0);
}
