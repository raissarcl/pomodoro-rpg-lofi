import { ENEMIES_V1, type EnemySeed } from '../enemies';
import { ITEMS_V1, type ItemSeed } from '../items';
import { MERCENARIES_V1, type MercenarySeed } from '../mercenaries';
import { SPELLS_V1, type SpellDef, type SpellId } from '../spells';
import { GUILD_PRODUCTS, type UnlockProduct } from '../unlocks';
import {
  flavorSpellFields,
  getActiveContentThemeId,
  getFlavorPack,
  type ContentThemeId,
} from './state';

export function flavoredEnemies(theme: ContentThemeId = getActiveContentThemeId()): EnemySeed[] {
  const pack = getFlavorPack(theme);
  return ENEMIES_V1.map((e) => {
    const f = pack.enemies[e.id];
    return f ? { ...e, name: f.name, lore: f.lore } : e;
  });
}

export function flavoredItems(theme: ContentThemeId = getActiveContentThemeId()): ItemSeed[] {
  const pack = getFlavorPack(theme);
  return ITEMS_V1.map((item) => {
    const f = pack.items[item.id];
    return f ? { ...item, name: f.name } : item;
  });
}

export function flavoredMercs(theme: ContentThemeId = getActiveContentThemeId()): MercenarySeed[] {
  const pack = getFlavorPack(theme);
  return MERCENARIES_V1.map((m) => {
    const f = pack.mercs[m.id];
    return f ? { ...m, name: f.name, lore: f.lore } : m;
  });
}

export function flavorSpell(spell: SpellDef, theme?: ContentThemeId): SpellDef {
  const f = flavorSpellFields(spell.id, spell.name, spell.lore, theme);
  return { ...spell, name: f.name, lore: f.lore };
}

export function getFlavoredSpell(id: SpellId | null): SpellDef | null {
  if (!id) return null;
  const base = SPELLS_V1.find((s) => s.id === id) ?? null;
  return base ? flavorSpell(base) : null;
}

export function flavoredGuildProducts(
  theme: ContentThemeId = getActiveContentThemeId(),
): UnlockProduct[] {
  const pack = getFlavorPack(theme);
  return GUILD_PRODUCTS.map((p) =>
    p.id === 'pack_office'
      ? { ...p, name: pack.packOffice.name, description: pack.packOffice.description }
      : p,
  );
}
