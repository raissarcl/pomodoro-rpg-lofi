import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useMemo } from 'react';
import { Screen } from '../components/Screen';
import { EnemyGlyph } from '../components/sprites/HeroPortrait';
import { isUnlocked } from '../content/unlocks';
import { useDatabase } from '../db/DatabaseProvider';
import { rarityLabel } from '../domain';
import { colors, spacing, typography } from '../theme';

export function BestiaryScreen() {
  const { enemies, bestiary, unlocks } = useDatabase();
  const defeatMap = new Map(bestiary.map((b) => [b.enemyId, b]));
  const visible = useMemo(
    () => enemies.filter((e) => isUnlocked(e.id, unlocks)),
    [enemies, unlocks],
  );
  const discovered = visible.filter((e) => defeatMap.has(e.id)).length;

  return (
    <Screen title="Bestiário" scroll={false}>
      <Text style={styles.summary}>
        {discovered}/{visible.length} descobertos
      </Text>
      <FlatList
        style={styles.flex}
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const entry = defeatMap.get(item.id);
          const unlocked = Boolean(entry);
          return (
            <View style={[styles.row, !unlocked && styles.locked]}>
              <EnemyGlyph
                enemyId={item.id}
                rarity={item.rarity}
                locked={!unlocked}
                size={52}
              />
              <View style={styles.meta}>
                <Text style={styles.name}>{unlocked ? item.name : '???'}</Text>
                <Text style={styles.sub}>
                  {unlocked
                    ? `${rarityLabel(item.rarity)} · ${item.lore} · ${entry?.defeatCount ?? 0} derrota(s)`
                    : 'Derrote em uma expedição para revelar'}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  list: { gap: spacing.sm, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  locked: { opacity: 0.55 },
  meta: { flex: 1, gap: spacing.xs },
  name: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  sub: { ...typography.caption, color: colors.inkMuted },
});
