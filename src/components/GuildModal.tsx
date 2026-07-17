import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

export type GuildAlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

export type GuildAlertOptions = {
  title: string;
  message?: string;
  buttons?: GuildAlertButton[];
};

type GuildModalContextValue = {
  showAlert: (opts: GuildAlertOptions) => void;
};

const GuildModalContext = createContext<GuildModalContextValue | null>(null);

export function GuildModalProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<GuildAlertOptions | null>(null);

  const showAlert = useCallback((next: GuildAlertOptions) => {
    setOpts(next);
  }, []);

  const dismiss = useCallback(() => setOpts(null), []);

  const buttons: GuildAlertButton[] =
    opts?.buttons && opts.buttons.length > 0
      ? opts.buttons
      : [{ text: 'OK', style: 'default' }];

  const value = useMemo(() => ({ showAlert }), [showAlert]);

  return (
    <GuildModalContext.Provider value={value}>
      {children}
      <Modal visible={Boolean(opts)} transparent animationType="fade" onRequestClose={dismiss}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            {opts ? (
              <>
                <Text style={styles.title}>{opts.title}</Text>
                {opts.message ? <Text style={styles.message}>{opts.message}</Text> : null}
                <View style={styles.actions}>
                  {buttons.map((btn, i) => {
                    const destructive = btn.style === 'destructive';
                    const cancel = btn.style === 'cancel';
                    return (
                      <Pressable
                        key={`${btn.text}-${i}`}
                        style={[
                          styles.btn,
                          destructive && styles.btnDestructive,
                          cancel && styles.btnCancel,
                          !destructive && !cancel && styles.btnPrimary,
                        ]}
                        onPress={() => {
                          dismiss();
                          btn.onPress?.();
                        }}
                      >
                        <Text
                          style={[
                            styles.btnText,
                            destructive && styles.btnTextOnDark,
                            cancel && styles.btnTextMuted,
                            !destructive && !cancel && styles.btnTextOnDark,
                          ]}
                        >
                          {btn.text}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </GuildModalContext.Provider>
  );
}

export function useGuildModal(): GuildModalContextValue {
  const ctx = useContext(GuildModalContext);
  if (!ctx) {
    throw new Error('useGuildModal must be used within GuildModalProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.bgPanel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    fontSize: 20,
    color: colors.ink,
  },
  message: {
    ...typography.body,
    color: colors.inkMuted,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  btn: {
    borderRadius: 10,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: colors.accentTeal,
  },
  btnDestructive: {
    backgroundColor: colors.accentCoral,
  },
  btnCancel: {
    backgroundColor: colors.bgDeep,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  btnText: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  btnTextOnDark: {
    color: colors.bgDeep,
  },
  btnTextMuted: {
    color: colors.ink,
  },
});
