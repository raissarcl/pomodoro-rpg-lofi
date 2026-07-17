import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

type Props = { children: ReactNode };
type State = { error: Error | null };

/** Keeps release builds from silent-exiting on JS boot errors. */
export class BootErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[BootErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <View style={styles.root}>
        <Text style={styles.title}>Falha ao abrir</Text>
        <Text style={styles.hint}>Copie este erro e manda no chat:</Text>
        <ScrollView style={styles.box} contentContainerStyle={styles.boxInner}>
          <Text style={styles.msg} selectable>
            {this.state.error.message}
          </Text>
          {this.state.error.stack ? (
            <Text style={styles.stack} selectable>
              {this.state.error.stack}
            </Text>
          ) : null}
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgDeep,
    padding: spacing.lg,
    paddingTop: 64,
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.accentCoral,
  },
  hint: {
    ...typography.body,
    color: colors.inkMuted,
  },
  box: {
    flex: 1,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    marginTop: spacing.sm,
  },
  boxInner: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  msg: {
    ...typography.body,
    color: colors.ink,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  stack: {
    ...typography.caption,
    color: colors.inkMuted,
  },
});
