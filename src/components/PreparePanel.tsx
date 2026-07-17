import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMemo } from 'react';
import { useDatabase } from '../db/DatabaseProvider';
import {
  cancelMercenaryHire,
  cancelSpellPrep,
  hireMercenary,
  prepareSpell,
} from '../db/gameActions';
import type { MercenaryRow } from '../db/types';
import { flavorSpell } from '../content/themes';
import {
  SPELLS_V1,
  workTagLabel,
  effectiveMercGoldBonus,
  formatSpellPreview,
  mercTagBias,
  prepareTipForTag,
  sortByTagAffinity,
  type SpellId,
} from '../domain';
import { useSession } from '../session/SessionProvider';
import { colors, spacing, typography } from '../theme';
import { useGuildModal } from './GuildModal';
import { GuildIcon } from './icons/GuildIcon';

type Props = {
  expanded: boolean;
  onToggle: () => void;
};

function bonusPreview(merc: MercenaryRow, streak: number): string {
  const parts: string[] = [];
  if (merc.xpBonusPercent > 0) {
    parts.push(`+${Math.round(merc.xpBonusPercent * 100)}% XP`);
  }
  const gold = effectiveMercGoldBonus(merc.goldBonusPercent, merc.streakGoldMin, streak);
  if (merc.goldBonusPercent > 0) {
    if (gold > 0) {
      parts.push(`+${Math.round(gold * 100)}% ouro`);
    } else {
      parts.push(
        `+${Math.round(merc.goldBonusPercent * 100)}% ouro (sequência ≥ ${merc.streakGoldMin})`,
      );
    }
  }
  if (merc.uncommonWeightMult > 1) {
    parts.push('mais incomuns+');
  }
  return parts.join(' · ') || 'Sem bônus';
}

export function PreparePanel({ expanded, onToggle }: Props) {
  const { db, player, mercenaries, refresh, contentThemeId } = useDatabase();
  const { showAlert } = useGuildModal();
  const { preparedSpellId, tag } = useSession();
  const active = mercenaries.find((m) => m.id === player?.activeMercenaryId) ?? null;
  const streak = player?.streak ?? 0;

  const flavoredSpells = useMemo(
    () => SPELLS_V1.map((s) => flavorSpell(s, contentThemeId)),
    [contentThemeId],
  );
  const activeSpell = flavoredSpells.find((s) => s.id === preparedSpellId) ?? null;

  const spells = useMemo(() => sortByTagAffinity(tag, flavoredSpells), [tag, flavoredSpells]);
  const mercsSorted = useMemo(
    () =>
      sortByTagAffinity(
        tag,
        mercenaries.map((m) => ({ ...m, tagBias: mercTagBias(m.id) })),
      ),
    [tag, mercenaries],
  );

  const onHire = async (merc: MercenaryRow) => {
    if (!player) return;
    const res = await hireMercenary(db, player, merc);
    if (!res.ok) {
      showAlert({ title: 'Grupo', message: res.reason });
      return;
    }
    await refresh();
  };

  const onCancelMerc = async () => {
    if (!player) return;
    await cancelMercenaryHire(db, player, active);
    await refresh();
  };

  const onPrepareSpell = async (id: SpellId) => {
    if (!player) return;
    if (preparedSpellId === id) {
      await cancelSpellPrep(db, player);
      await refresh();
      return;
    }
    const res = await prepareSpell(db, player, id);
    if (!res.ok) {
      showAlert({ title: 'Magia', message: res.reason });
      return;
    }
    await refresh();
  };

  const onCancelSpell = async () => {
    if (!player) return;
    await cancelSpellPrep(db, player);
    await refresh();
  };

  return (
    <View style={styles.wrap}>
      <Pressable onPress={onToggle} style={styles.header}>
        <Text style={styles.headerText}>
          {expanded ? '▾' : '▸'} Preparar expedição
        </Text>
        {active || activeSpell ? (
          <Text style={styles.activeChip} numberOfLines={1}>
            {[active?.name, activeSpell?.name].filter(Boolean).join(' · ')}
          </Text>
        ) : (
          <Text style={styles.muted}>opcional</Text>
        )}
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <Text style={styles.tip}>{prepareTipForTag(tag)}</Text>
          <Text style={styles.gearTip}>Bônus de equipamento: equipe no Personagem.</Text>

          <View style={styles.sectionRow}>
            <GuildIcon name="spell" size={14} color={colors.accentSky} />
            <Text style={styles.sectionLabel}>Magia (1)</Text>
          </View>
          <Text style={styles.hint}>
            Pague ouro para preparar — altera eventos e loot na próxima sessão.
          </Text>
          {activeSpell ? (
            <Pressable onPress={() => void onCancelSpell()} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>
                Cancelar {activeSpell.name} (reembolso {activeSpell.cost}g)
              </Text>
            </Pressable>
          ) : null}
          {spells.map((spell) => {
            const selected = preparedSpellId === spell.id;
            const match = spell.tagBias === tag;
            return (
              <View
                key={spell.id}
                style={[styles.row, selected && styles.rowHired, match && styles.rowMatch]}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{spell.name}</Text>
                    {match ? (
                      <Text style={styles.badge}>Boa p/ {workTagLabel(tag)}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.lore}>{spell.lore}</Text>
                  <Text style={styles.bonus}>{formatSpellPreview(spell)}</Text>
                </View>
                {selected ? (
                  <Text style={styles.hired}>Ativa</Text>
                ) : (
                  <Pressable
                    onPress={() => void onPrepareSpell(spell.id)}
                    style={styles.hireBtn}
                    disabled={Boolean(preparedSpellId)}
                  >
                    <Text style={styles.hireText}>{spell.cost}g</Text>
                  </Pressable>
                )}
              </View>
            );
          })}

          <View style={[styles.sectionRow, { marginTop: spacing.sm }]}>
            <GuildIcon name="merc" size={14} color={colors.accentGold} />
            <Text style={styles.sectionLabel}>Mercenário</Text>
          </View>
          <Text style={styles.hint}>
            Contrate 1 com ouro. Vale só a próxima sessão.
          </Text>
          {active ? (
            <Pressable onPress={() => void onCancelMerc()} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>
                Cancelar {active.name} (reembolso {active.cost}g)
              </Text>
            </Pressable>
          ) : null}
          {mercsSorted.map((merc) => {
            const hired = active?.id === merc.id;
            const match = merc.tagBias === tag;
            return (
              <View
                key={merc.id}
                style={[styles.row, hired && styles.rowHired, match && styles.rowMatch]}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{merc.name}</Text>
                    {match ? (
                      <Text style={styles.badge}>Boa p/ {workTagLabel(tag)}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.lore}>{merc.lore}</Text>
                  <Text style={styles.bonus}>{bonusPreview(merc, streak)}</Text>
                </View>
                {hired ? (
                  <Text style={styles.hired}>Ativo</Text>
                ) : (
                  <Pressable
                    onPress={() => void onHire(merc)}
                    style={styles.hireBtn}
                    disabled={Boolean(active)}
                  >
                    <Text style={styles.hireText}>{merc.cost}g</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerText: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  activeChip: {
    ...typography.caption,
    color: colors.accentGold,
    flexShrink: 1,
  },
  muted: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  tip: {
    ...typography.caption,
    color: colors.accentSky,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  gearTip: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.ink,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hint: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgDeep,
    borderRadius: 10,
    padding: spacing.md,
  },
  rowHired: {
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
  rowMatch: {
    borderWidth: 1,
    borderColor: colors.accentTeal,
  },
  nameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  badge: {
    ...typography.caption,
    fontSize: 11,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  lore: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  bonus: {
    ...typography.caption,
    color: colors.accentTeal,
    marginTop: 2,
  },
  hireBtn: {
    backgroundColor: colors.accentGold,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  hireText: {
    ...typography.caption,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.bgDeep,
  },
  hired: {
    ...typography.caption,
    color: colors.accentGold,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  cancelBtn: {
    padding: spacing.sm,
  },
  cancelText: {
    ...typography.caption,
    color: colors.accentCoral,
  },
});
