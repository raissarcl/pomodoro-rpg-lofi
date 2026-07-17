import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { FocusEventInstance } from '../content/focusEvents';
import { colors, spacing, typography } from '../theme';

export function FocusEventLog({ events }: { events: FocusEventInstance[] }) {
  if (events.length === 0) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Diário da expedição</Text>
        <Text style={styles.empty}>Aguardando o primeiro evento…</Text>
      </View>
    );
  }

  const visible = events.slice(-6).reverse();

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Diário da expedição</Text>
      <ScrollView style={styles.list} nestedScrollEnabled>
        {visible.map((evt, idx) => (
          <EventRow key={`${evt.id}-${events.length - idx}`} evt={evt} newest={idx === 0} />
        ))}
      </ScrollView>
    </View>
  );
}

function EventRow({ evt, newest }: { evt: FocusEventInstance; newest: boolean }) {
  const opacity = useSharedValue(newest ? 0 : 1);
  const translateY = useSharedValue(newest ? 10 : 0);

  useEffect(() => {
    if (!newest) return;
    opacity.value = withTiming(1, { duration: 280 });
    translateY.value = withTiming(0, { duration: 280 });
  }, [newest, opacity, translateY]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.row, style]}>
      <View style={[styles.dot, { backgroundColor: kindColor(evt.kind) }]} />
      <Text style={[styles.text, { color: kindColor(evt.kind) === colors.inkMuted ? colors.ink : kindColor(evt.kind) }]}>
        {evt.text}
      </Text>
    </Animated.View>
  );
}

function kindColor(kind: FocusEventInstance['kind']) {
  if (kind === 'good') return colors.accentTeal;
  if (kind === 'bad') return colors.accentCoral;
  return colors.inkMuted;
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    maxHeight: 160,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  title: {
    ...typography.caption,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  empty: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  text: {
    ...typography.caption,
    flex: 1,
  },
});
