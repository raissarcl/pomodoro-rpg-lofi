import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMemo } from 'react';
import { spacing, typography, useThemeColors, type ColorTokens } from '../theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  color?: string;
};

function makeStyles(colors: ColorTokens) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.bgRaised,
      backgroundColor: colors.bgPanel,
    },
    chipSelected: {
      borderColor: colors.accentGold,
    },
    chipText: {
      ...typography.caption,
      color: colors.inkMuted,
      fontFamily: 'SourceSans3_600SemiBold',
    },
    chipTextSelected: {
      color: colors.ink,
    },
    button: {
      paddingVertical: spacing.md,
      borderRadius: 12,
      alignItems: 'center',
    },
    primary: {
      backgroundColor: colors.accentTeal,
    },
    danger: {
      backgroundColor: colors.accentCoral,
    },
    disabled: {
      opacity: 0.5,
    },
    buttonText: {
      ...typography.body,
      fontFamily: 'SourceSans3_600SemiBold',
      color: colors.bgDeep,
    },
    stepperRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.bgPanel,
      borderRadius: 10,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    stepperLabel: {
      ...typography.caption,
      color: colors.inkMuted,
      flex: 1,
    },
    stepperControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    stepperBtn: {
      width: 36,
      height: 36,
      borderRadius: 8,
      backgroundColor: colors.bgRaised,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepperDisabled: {
      opacity: 0.35,
    },
    stepperBtnText: {
      ...typography.body,
      fontFamily: 'SourceSans3_600SemiBold',
      color: colors.ink,
      fontSize: 20,
      lineHeight: 24,
    },
    stepperValue: {
      ...typography.body,
      fontFamily: 'SourceSans3_600SemiBold',
      color: colors.ink,
      minWidth: 64,
      textAlign: 'center',
    },
  });
}

export function Chip({ label, selected, onPress, color }: ChipProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.chipSelected,
        selected && color ? { borderColor: color, backgroundColor: colors.bgRaised } : null,
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return <View style={styles.row}>{children}</View>;
}

export function StepperRow({
  label,
  value,
  unit = 'min',
  min,
  max,
  onDec,
  onInc,
}: {
  label: string;
  value: number;
  unit?: string;
  min?: number;
  max?: number;
  onDec: () => void;
  onInc: () => void;
}) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const decDisabled = min != null && value <= min;
  const incDisabled = max != null && value >= max;
  return (
    <View style={styles.stepperRow}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperControls}>
        <Pressable
          onPress={onDec}
          style={[styles.stepperBtn, decDisabled && styles.stepperDisabled]}
          hitSlop={8}
          disabled={decDisabled}
        >
          <Text style={styles.stepperBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue}>
          {value}
          {unit ? ` ${unit}` : ''}
        </Text>
        <Pressable
          onPress={onInc}
          style={[styles.stepperBtn, incDisabled && styles.stepperDisabled]}
          hitSlop={8}
          disabled={incDisabled}
        >
          <Text style={styles.stepperBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  danger,
  disabled,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        danger ? styles.danger : styles.primary,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}
