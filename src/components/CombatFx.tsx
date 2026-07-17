import { ReactNode, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { rarityLabel } from '../domain';
import { colors, spacing, typography } from '../theme';
import type { ItemRow, Rarity } from '../db/types';
import type { SpellId } from '../content/spells';
import { SpellAura } from './SpellAura';
import { EnemyGlyph, HeroPortrait } from './sprites/HeroPortrait';
import { MercPortrait } from './sprites/MercPortrait';

export function IdleBob({ children }: { children: ReactNode }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function EncounterBanner({ name, rarity }: { name: string; rarity: Rarity }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);
  useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 });
    translateY.value = withTiming(0, { duration: 450, easing: Easing.out(Easing.cubic) });
  }, [opacity, translateY]);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
  return (
    <Animated.View style={[styles.encounter, style]}>
      <Text style={styles.encounterEyebrow}>Encontro</Text>
      <Text style={styles.encounterName}>{name}</Text>
      <Text style={[styles.encounterRarity, { color: colors.rarity[rarity] }]}>
        {rarityLabel(rarity)}
      </Text>
    </Animated.View>
  );
}

export function ResultOverlay({
  kind,
  title,
  lines,
  onContinue,
}: {
  kind: 'victory' | 'flee' | 'levelup';
  title: string;
  lines: string[];
  onContinue: () => void;
}) {
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withTiming(1, { duration: 280 });
    scale.value = withSequence(
      withTiming(1.06, { duration: 280 }),
      withTiming(1, { duration: 180 }),
    );
  }, [opacity, scale, kind]);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const accent =
    kind === 'flee' ? colors.accentCoral : kind === 'levelup' ? colors.accentTeal : colors.accentGold;

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.card, style, { borderColor: accent }]}>
        <Text style={[styles.cardTitle, { color: accent }]}>{title}</Text>
        {lines.map((line) => (
          <Text key={line} style={styles.cardLine}>
            {line}
          </Text>
        ))}
        <Text style={styles.continue} onPress={onContinue}>
          Continuar
        </Text>
      </Animated.View>
    </View>
  );
}

export function AvatarStack({
  name,
  equipped,
  size = 120,
  companionMercId,
  companionName,
  spellId,
}: {
  name: string;
  equipped: Partial<Record<'weapon' | 'shield' | 'cape' | 'accessory', ItemRow | undefined>>;
  size?: number;
  companionMercId?: string | null;
  companionName?: string | null;
  spellId?: SpellId | null;
}) {
  const mercSize = Math.round(size * 0.72);
  return (
    <View style={styles.partyCol}>
      <View style={styles.partyRow}>
        <View style={styles.heroWrap}>
          {spellId ? <SpellAura spellId={spellId} /> : null}
          <IdleBob>
            <View style={[styles.avatar, { width: size, height: size + 24 }]}>
              <HeroPortrait size={size} equipped={equipped} />
              <Text style={styles.avatarName}>{name}</Text>
            </View>
          </IdleBob>
        </View>
        {companionMercId ? (
          <IdleBob>
            <View style={[styles.avatar, { width: mercSize, height: mercSize + 22 }]}>
              <MercPortrait mercId={companionMercId} size={mercSize} />
              <Text style={styles.avatarName} numberOfLines={1}>
                {companionName ?? 'Aliado'}
              </Text>
            </View>
          </IdleBob>
        ) : null}
      </View>
    </View>
  );
}

export function EnemySprite({
  name,
  rarity,
  defeated,
  enemyId,
}: {
  name: string;
  rarity: Rarity;
  defeated?: boolean;
  enemyId?: string;
}) {
  return (
    <IdleBob>
      <View
        style={[
          styles.enemy,
          {
            borderColor: colors.rarity[rarity],
            opacity: defeated ? 0.45 : 1,
            transform: [{ rotate: defeated ? '12deg' : '0deg' }],
          },
        ]}
      >
        <EnemyGlyph enemyId={enemyId ?? name} rarity={rarity} size={56} />
        <Text style={styles.enemyName} numberOfLines={2}>
          {name}
        </Text>
      </View>
    </IdleBob>
  );
}

const styles = StyleSheet.create({
  encounter: {
    alignItems: 'center',
    backgroundColor: colors.bgPanel,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
  encounterEyebrow: {
    ...typography.caption,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  encounterName: {
    ...typography.title,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  encounterRarity: {
    ...typography.caption,
    marginTop: spacing.xs,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 20,
  },
  card: {
    width: '100%',
    backgroundColor: colors.bgPanel,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 2,
    gap: spacing.sm,
  },
  cardTitle: {
    ...typography.title,
  },
  cardLine: {
    ...typography.body,
    color: colors.ink,
  },
  continue: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.accentTeal,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  partyCol: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  partyRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  heroWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarName: {
    ...typography.caption,
    color: colors.ink,
    marginTop: 4,
    textAlign: 'center',
    maxWidth: 100,
  },
  enemy: {
    width: 110,
    height: 120,
    borderRadius: 14,
    borderWidth: 3,
    backgroundColor: colors.bgPanel,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    gap: spacing.xs,
  },
  enemyName: {
    ...typography.caption,
    color: colors.ink,
    textAlign: 'center',
  },
});
