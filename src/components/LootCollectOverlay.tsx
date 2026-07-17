import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { PendingLoot } from '../db/types';
import { colors, spacing, typography } from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  pending: PendingLoot;
  dropName: string | null;
  onClaimXp: () => void;
  onClaimGold: () => void;
  onClaimDrop: () => void;
  onClaimAll: () => void;
  onContinue: () => void;
};

function LootOrb({
  label,
  amount,
  color,
  claimed,
  hidden,
  onPress,
}: {
  label: string;
  amount: string;
  color: string;
  claimed: boolean;
  hidden?: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(0.6);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (hidden) return;
    opacity.value = withTiming(1, { duration: 280 });
    scale.value = withSpring(1, { damping: 12 });
  }, [hidden, opacity, scale]);

  useEffect(() => {
    if (claimed) {
      scale.value = withSequence(
        withTiming(1.2, { duration: 120 }),
        withTiming(0.2, { duration: 220, easing: Easing.in(Easing.cubic) }),
      );
      opacity.value = withTiming(0.35, { duration: 280 });
    }
  }, [claimed, opacity, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (hidden) return null;

  return (
    <Pressable onPress={claimed ? undefined : onPress} disabled={claimed}>
      <Animated.View style={[styles.orb, { borderColor: color }, style]}>
        <Text style={[styles.orbAmount, { color }]}>{amount}</Text>
        <Text style={styles.orbLabel}>{claimed ? 'Coletado' : label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function LootCollectOverlay({
  title,
  subtitle,
  pending,
  dropName,
  onClaimXp,
  onClaimGold,
  onClaimDrop,
  onClaimAll,
  onContinue,
}: Props) {
  const allClaimed = pending.claimedXp && pending.claimedGold && pending.claimedDrop;
  const hasXp = pending.xp > 0;
  const hasGold = pending.gold > 0;
  const hasDrop = Boolean(pending.dropItemId);

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

        {pending.disciplineApplied ? (
          <Text style={styles.badge}>Disciplina: +8% ouro (pausa concluída)</Text>
        ) : null}
        {pending.gearSummary ? (
          <Text style={styles.meta}>Equipamento: {pending.gearSummary}</Text>
        ) : null}
        {pending.eventSummary ? (
          <Text style={styles.eventSummary}>{pending.eventSummary}</Text>
        ) : null}
        {(pending.eventLines?.length ?? 0) > 0 ? (
          <View style={styles.lines}>
            {pending.eventLines!.slice(-3).map((line) => (
              <Text key={line} style={styles.line}>
                · {line}
              </Text>
            ))}
          </View>
        ) : null}
        {pending.duplicateGold > 0 ? (
          <Text style={styles.meta}>
            Drop duplicado convertido em +{pending.duplicateGold}g
          </Text>
        ) : null}

        <Text style={styles.hint}>Toque nos orbs para coletar</Text>

        <View style={styles.orbs}>
          <LootOrb
            label="XP"
            amount={`+${pending.xp}`}
            color={colors.accentTeal}
            claimed={pending.claimedXp}
            hidden={!hasXp}
            onPress={onClaimXp}
          />
          <LootOrb
            label="Ouro"
            amount={`+${pending.gold}`}
            color={colors.accentGold}
            claimed={pending.claimedGold}
            hidden={!hasGold}
            onPress={onClaimGold}
          />
          <LootOrb
            label="Drop"
            amount={dropName ? dropName.slice(0, 10) : 'Item'}
            color={colors.rarity.rare}
            claimed={pending.claimedDrop}
            hidden={!hasDrop}
            onPress={onClaimDrop}
          />
        </View>

        {!allClaimed ? (
          <Pressable onPress={onClaimAll} style={styles.claimAll}>
            <Text style={styles.claimAllText}>Coletar tudo</Text>
          </Pressable>
        ) : (
          <Pressable onPress={onContinue} style={styles.continue}>
            <Text style={styles.continueText}>Continuar</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 30,
  },
  card: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: colors.bgPanel,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.accentGold,
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.accentGold,
  },
  subtitle: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  badge: {
    ...typography.caption,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  eventSummary: {
    ...typography.caption,
    color: colors.accentSky,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  lines: { gap: 2 },
  line: {
    ...typography.caption,
    color: colors.inkMuted,
    fontSize: 12,
  },
  hint: {
    ...typography.caption,
    color: colors.ink,
  },
  orbs: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    minHeight: 100,
  },
  orb: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    backgroundColor: colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  orbAmount: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 14,
    textAlign: 'center',
  },
  orbLabel: {
    ...typography.caption,
    color: colors.inkMuted,
    fontSize: 11,
    marginTop: 2,
  },
  claimAll: {
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.bgRaised,
    alignItems: 'center',
  },
  claimAllText: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  continue: {
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.accentTeal,
    alignItems: 'center',
  },
  continueText: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.bgDeep,
  },
});
