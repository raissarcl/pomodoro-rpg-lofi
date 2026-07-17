import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { SpellId } from '../content/spells';
import { colors } from '../theme';

/** Soft looping aura keyed by prepared spell. */
export function SpellAura({ spellId }: { spellId: SpellId }) {
  const pulse = useSharedValue(0.35);
  const spin = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.3, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
    spin.value = withRepeat(withTiming(1, { duration: 4800, easing: Easing.linear }), -1, false);
  }, [pulse, spin, spellId]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.92 + pulse.value * 0.12 }],
  }));

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  const color =
    spellId === 'spell_focus_ward'
      ? colors.accentTeal
      : spellId === 'spell_loot_lure'
        ? colors.accentGold
        : spellId === 'spell_xp_chant'
          ? colors.accentSky
          : colors.rarity.rare;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Animated.View style={[styles.ring, { borderColor: color }, ringStyle]} />
      <Animated.View style={[styles.orbit, orbitStyle]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        {spellId === 'spell_scout_eye' ? (
          <View style={[styles.dot, styles.dotSecondary, { backgroundColor: color }]} />
        ) : null}
      </Animated.View>
      {spellId === 'spell_focus_ward' ? (
        <View style={[styles.shieldHint, { borderColor: color }]} />
      ) : null}
      {spellId === 'spell_loot_lure' ? (
        <View style={[styles.coinHint, { backgroundColor: color }]} />
      ) : null}
      {spellId === 'spell_xp_chant' ? (
        <View style={[styles.xpHint, { borderColor: color }]} />
      ) : null}
      {spellId === 'spell_scout_eye' ? (
        <View style={[styles.eyeHint, { borderColor: color }]} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 2,
  },
  orbit: {
    position: 'absolute',
    width: 128,
    height: 128,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 2,
  },
  dotSecondary: {
    position: 'absolute',
    bottom: 2,
    marginTop: 0,
  },
  shieldHint: {
    position: 'absolute',
    width: 28,
    height: 34,
    borderRadius: 6,
    borderWidth: 2,
    opacity: 0.55,
  },
  coinHint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    opacity: 0.7,
    bottom: 18,
  },
  xpHint: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    opacity: 0.5,
    transform: [{ rotate: '45deg' }],
  },
  eyeHint: {
    position: 'absolute',
    width: 36,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    opacity: 0.55,
  },
});
