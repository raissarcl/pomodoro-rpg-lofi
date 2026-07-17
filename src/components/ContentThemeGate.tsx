import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CONTENT_THEME_IDS,
  getFlavorPack,
  type ContentThemeId,
} from '../content/themes';
import { colors, spacing, typography } from '../theme';

type Props = {
  onSelect: (id: ContentThemeId) => void;
};

/** First-run gate: pick a content theme before playing. */
export function ContentThemeGate({ onSelect }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.brand}>Guilda do Foco</Text>
      <Text style={styles.title}>Qual é a sua área?</Text>
      <Text style={styles.hint}>
        Isso muda nomes de inimigos, itens e eventos. Você pode trocar depois em Ajustes.
      </Text>
      <View style={styles.list}>
        {CONTENT_THEME_IDS.map((id) => {
          const pack = getFlavorPack(id);
          return (
            <Pressable key={id} style={styles.card} onPress={() => onSelect(id)}>
              <Text style={styles.cardTitle}>{pack.label}</Text>
              <Text style={styles.cardBlurb}>{pack.blurb}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgDeep,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl * 1.5,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  brand: {
    ...typography.caption,
    color: colors.accentGold,
    fontFamily: 'SourceSans3_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    color: colors.ink,
  },
  hint: {
    ...typography.body,
    color: colors.inkMuted,
    marginBottom: spacing.sm,
  },
  list: { gap: spacing.sm, flex: 1 },
  card: {
    backgroundColor: colors.bgPanel,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
    gap: 4,
  },
  cardTitle: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.accentTeal,
    fontSize: 18,
  },
  cardBlurb: {
    ...typography.caption,
    color: colors.inkMuted,
  },
});
