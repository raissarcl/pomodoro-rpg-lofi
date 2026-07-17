import type { FocusEventDef, FocusEventInstance } from '../content/focusEvents';
import { FOCUS_EVENTS_V1 } from '../content/focusEvents';
import { flavorEventText } from '../content/themes';
import type { SpellDef } from '../content/spells';
import type { MercenaryRow } from '../db/types';

export type EventRollContext = {
  eventLuck: number;
  spell: SpellDef | null;
  spellPower: number;
  mercenary: MercenaryRow | null;
};

function weightForEvent(def: FocusEventDef, ctx: EventRollContext): number {
  let w = def.weight;
  const luck = Math.max(0, ctx.eventLuck);
  const power = 1 + Math.max(0, ctx.spellPower);

  if (def.kind === 'good') {
    w *= 1 + luck;
    if (ctx.spell) {
      w *= ctx.spell.discoveryWeightMult;
      if (def.id === 'evt_discovery') {
        w *= 1 + 0.5 * (ctx.spell.discoveryWeightMult - 1) * power;
      }
    }
    if (ctx.mercenary?.id === 'merc_scout' && (def.id === 'evt_discovery' || def.id === 'evt_insight')) {
      w *= 1.35;
    }
    if (ctx.mercenary && def.id === 'evt_merc_assist') {
      w *= 2.2;
    }
  }

  if (def.kind === 'bad') {
    w *= Math.max(0.25, 1 - luck * 0.8);
    if (ctx.spell) {
      const factor = ctx.spell.badWeightFactor;
      const effective = factor / power;
      w *= Math.min(1, Math.max(0.2, effective));
    }
    if (ctx.mercenary?.id === 'merc_guard') {
      w *= 0.7;
    }
  }

  if (def.kind === 'neutral' && ctx.mercenary?.id === 'merc_bard') {
    w *= 1.1;
  }

  return Math.max(0.01, w);
}

export function rollFocusEvent(ctx: EventRollContext, secondsLeft: number): FocusEventInstance {
  const weighted = FOCUS_EVENTS_V1.map((def) => ({ def, w: weightForEvent(def, ctx) }));
  const total = weighted.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  let chosen = weighted[0]!.def;
  for (const entry of weighted) {
    r -= entry.w;
    if (r <= 0) {
      chosen = entry.def;
      break;
    }
  }

  let xpMultDelta = chosen.xpMultDelta;
  let goldMultDelta = chosen.goldMultDelta;
  const power = 1 + Math.max(0, ctx.spellPower) * 0.5;

  if (ctx.spell && chosen.kind === 'good') {
    xpMultDelta += ctx.spell.xpSettleBonus * 0.25 * power;
    goldMultDelta += ctx.spell.goldSettleBonus * 0.25 * power;
  }

  if (ctx.mercenary?.id === 'merc_scribe' && chosen.kind === 'good') {
    xpMultDelta += 0.015;
  }
  if (ctx.mercenary?.id === 'merc_bard' && chosen.kind === 'good') {
    goldMultDelta += 0.02;
  }

  return {
    id: chosen.id,
    kind: chosen.kind,
    text: flavorEventText(chosen.id, chosen.text),
    atSecondsLeft: secondsLeft,
    xpMultDelta,
    goldMultDelta,
  };
}

export function spellSettleBonuses(
  spell: SpellDef | null,
  spellPower: number,
): { xp: number; gold: number } {
  if (!spell) return { xp: 0, gold: 0 };
  const power = 1 + Math.max(0, spellPower);
  return {
    xp: spell.xpSettleBonus * power,
    gold: spell.goldSettleBonus * power,
  };
}
