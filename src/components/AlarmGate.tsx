import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

type Props = {
  kind: 'focus' | 'break';
  onDismiss: () => void;
};

export function AlarmGate({ kind, onDismiss }: Props) {
  const title = kind === 'focus' ? 'Expedição concluída!' : 'Pausa encerrada';
  const subtitle =
    kind === 'focus'
      ? 'Pare o alarme para ver o loot da vitória.'
      : 'Pare o alarme para voltar à guilda.';

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Alarme</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Pressable onPress={onDismiss} style={styles.button} accessibilityRole="button">
          <Text style={styles.buttonText}>Parar alarme</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 200,
    elevation: 200,
  },
  card: {
    width: '100%',
    backgroundColor: colors.bgPanel,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.accentCoral,
    gap: spacing.md,
    alignItems: 'center',
  },
  eyebrow: {
    ...typography.caption,
    color: colors.accentCoral,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    ...typography.title,
    color: colors.ink,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.sm,
    width: '100%',
    paddingVertical: spacing.lg,
    borderRadius: 12,
    backgroundColor: colors.accentCoral,
    alignItems: 'center',
  },
  buttonText: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.bgDeep,
    fontSize: 18,
  },
});
