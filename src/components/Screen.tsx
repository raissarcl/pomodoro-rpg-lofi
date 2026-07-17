import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography, useThemeColors } from '../theme';

type Props = {
  title: string;
  children?: ReactNode;
  style?: ViewStyle;
  scroll?: boolean;
};

export function Screen({ title, children, style, scroll = true }: Props) {
  const colors = useThemeColors();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          backgroundColor: colors.bgDeep,
        },
        gradient: {
          flex: 1,
        },
        flex: {
          flex: 1,
        },
        content: {
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.xl,
          gap: spacing.md,
        },
        title: {
          ...typography.title,
          color: colors.ink,
          marginTop: spacing.sm,
          marginBottom: spacing.sm,
        },
      }),
    [colors],
  );

  const body = (
    <>
      <Text style={styles.title}>{title}</Text>
      {children}
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <LinearGradient
        colors={[colors.bgDeep, colors.bgPanel, colors.bgDeep]}
        locations={[0, 0.45, 1]}
        style={styles.gradient}
      >
        {scroll ? (
          <ScrollView contentContainerStyle={[styles.content, style]}>{body}</ScrollView>
        ) : (
          <View style={[styles.content, styles.flex, style]}>{body}</View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}
