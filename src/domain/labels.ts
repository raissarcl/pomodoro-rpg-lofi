import type { ItemSlot, Rarity } from '../db/types';

export const SLOT_PT: Record<ItemSlot, string> = {
  weapon: 'Arma',
  shield: 'Escudo',
  cape: 'Capa',
  accessory: 'Acessório',
};

export const RARITY_PT: Record<Rarity, string> = {
  common: 'Comum',
  uncommon: 'Incomum',
  rare: 'Raro',
  epic: 'Épico',
};

export function slotLabel(slot: string): string {
  return SLOT_PT[slot as ItemSlot] ?? slot;
}

export function rarityLabel(rarity: string): string {
  return RARITY_PT[rarity as Rarity] ?? rarity;
}
