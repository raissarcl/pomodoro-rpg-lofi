import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/SessionProvider';
import { colors, spacing, typography } from '../theme';
import { GuildIcon } from './icons/GuildIcon';

/** Compact ambient controls during focus / break. */
export function AmbientBar() {
  const {
    phase,
    ambientEnabled,
    ambientMuted,
    ambientTrackTitle,
    toggleAmbientMute,
    nextAmbientTrack,
    prevAmbientTrack,
  } = useSession();

  if (!ambientEnabled) return null;
  if (phase !== 'focus' && phase !== 'break') return null;

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => void prevAmbientTrack()}
        style={styles.btn}
        hitSlop={8}
        accessibilityLabel="Faixa anterior"
      >
        <GuildIcon name="chevronLeft" size={22} color={colors.accentTeal} />
      </Pressable>
      <View style={styles.meta}>
        <Text style={styles.label}>Ambiente</Text>
        <Text style={styles.title} numberOfLines={1}>
          {ambientTrackTitle}
        </Text>
        {ambientMuted ? (
          <Text style={styles.hint}>Mudo</Text>
        ) : (
          <View style={styles.playingRow}>
            <View style={styles.dot} />
            <Text style={styles.hintPlaying}>Tocando</Text>
          </View>
        )}
      </View>
      <Pressable
        onPress={() => void toggleAmbientMute()}
        style={styles.btn}
        hitSlop={8}
        accessibilityLabel={ambientMuted ? 'Ativar som' : 'Silenciar'}
      >
        <GuildIcon
          name={ambientMuted ? 'volumeOff' : 'volumeOn'}
          size={22}
          color={ambientMuted ? colors.inkMuted : colors.accentTeal}
        />
      </Pressable>
      <Pressable
        onPress={() => void nextAmbientTrack()}
        style={styles.btn}
        hitSlop={8}
        accessibilityLabel="Próxima faixa"
      >
        <GuildIcon name="chevronRight" size={22} color={colors.accentTeal} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'stretch',
    backgroundColor: colors.bgDeep,
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  meta: { flex: 1, gap: 2 },
  label: {
    ...typography.caption,
    color: colors.accentSky,
    fontFamily: 'SourceSans3_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
  },
  title: {
    ...typography.caption,
    color: colors.ink,
  },
  hint: {
    ...typography.caption,
    color: colors.inkMuted,
    fontSize: 11,
  },
  playingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentTeal,
  },
  hintPlaying: {
    ...typography.caption,
    color: colors.accentTeal,
    fontSize: 11,
  },
  btn: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
