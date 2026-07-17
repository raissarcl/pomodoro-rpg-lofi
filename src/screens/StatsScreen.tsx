import { useCallback, useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { GuildIcon } from '../components/icons/GuildIcon';
import { Screen } from '../components/Screen';
import { EnemyGlyph, HeroPortrait } from '../components/sprites/HeroPortrait';
import { PrimaryButton } from '../components/Ui';
import { useDatabase } from '../db/DatabaseProvider';
import { getWeekStats, type WeekStats } from '../db/gameActions';
import { workTagLabel } from '../domain';
import type { WorkTag } from '../db/types';
import { colors, spacing, tagColors, typography } from '../theme';

const DAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function StatsScreen() {
  const { db, player, enemies } = useDatabase();
  const [stats, setStats] = useState<WeekStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      void getWeekStats(db).then(setStats);
    }, [db]),
  );

  const hours = ((stats?.focusedMinutes ?? 0) / 60).toFixed(1);
  const lastEnemy = enemies.find((e) => e.id === stats?.lastEnemyId);
  const tagEntries = Object.entries(stats?.byTag ?? {}).sort((a, b) => b[1] - a[1]);
  const maxTag = Math.max(1, ...tagEntries.map(([, m]) => m));
  const byDay = stats?.byDay ?? [0, 0, 0, 0, 0, 0, 0];
  const maxDay = Math.max(1, ...byDay);
  const empty = (stats?.focusedMinutes ?? 0) === 0;

  const share = async () => {
    const message = [
      `Guilda do Foco`,
      `Nv. ${player?.level ?? 1} · sequência ${player?.streak ?? 0}d`,
      `${hours}h focadas esta semana`,
      `${stats?.completed ?? 0} vitórias · ${stats?.cancelled ?? 0} fugas`,
      lastEnemy ? `Último inimigo: ${lastEnemy.name}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message });
  };

  return (
    <Screen title="Gráficos">
      <View style={styles.card}>
        <Text style={styles.label}>Esta semana</Text>
        <Text style={styles.value}>{hours}h</Text>
        <View style={styles.metaRow}>
          <Meta icon="xp" text={`${stats?.completed ?? 0} vitórias`} />
          <Meta icon="streak" text={`${player?.streak ?? 0}d sequência`} />
          <Meta icon="flee" text={`${stats?.cancelled ?? 0} fugas`} />
        </View>
        <Text style={styles.hint}>
          {stats?.suspect ?? 0} suspeitas nesta semana
        </Text>
      </View>

      {empty ? (
        <View style={styles.emptyCard}>
          <HeroPortrait size={96} />
          <Text style={styles.emptyTitle}>Sem foco esta semana</Text>
          <Text style={styles.hint}>
            Complete uma expedição na aba Foco para alimentar os gráficos.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.section}>Semana (minutos)</Text>
          <View style={styles.sparkRow}>
            {byDay.map((minutes, i) => (
              <SparkDay
                key={DAY_LABELS[i]}
                label={DAY_LABELS[i]!}
                minutes={minutes}
                maxDay={maxDay}
                empty={false}
              />
            ))}
          </View>

          <Text style={styles.section}>Vitórias vs fugas</Text>
          <View style={styles.compareRow}>
            <AnimatedBar
              label="vitórias"
              minutes={stats?.completed ?? 0}
              max={Math.max(1, (stats?.completed ?? 0) + (stats?.cancelled ?? 0))}
              color={colors.accentTeal}
            />
            <AnimatedBar
              label="fugas"
              minutes={stats?.cancelled ?? 0}
              max={Math.max(1, (stats?.completed ?? 0) + (stats?.cancelled ?? 0))}
              color={colors.accentCoral}
            />
          </View>

          <Text style={styles.section}>Por tag (minutos)</Text>
          {tagEntries.map(([tag, minutes]) => (
            <AnimatedBar
              key={tag}
              label={workTagLabel(tag as WorkTag)}
              minutes={minutes}
              max={maxTag}
              color={tagColors[tag] ?? colors.accentGold}
            />
          ))}
        </>
      )}

      {lastEnemy ? (
        <View style={styles.lastEnemy}>
          <EnemyGlyph enemyId={lastEnemy.id} rarity={lastEnemy.rarity} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={styles.section}>Último inimigo</Text>
            <Text style={styles.lastName}>{lastEnemy.name}</Text>
          </View>
        </View>
      ) : null}

      <PrimaryButton label="Compartilhar progresso" onPress={() => void share()} />
    </Screen>
  );
}

function SparkDay({
  label,
  minutes,
  maxDay,
  empty,
}: {
  label: string;
  minutes: number;
  maxDay: number;
  empty: boolean;
}) {
  const height = useSharedValue(0);
  useEffect(() => {
    const pct = empty || minutes <= 0 ? 0 : Math.max(6, (minutes / maxDay) * 100);
    height.value = withTiming(pct, { duration: 450 });
  }, [minutes, maxDay, empty, height]);
  const fillStyle = useAnimatedStyle(() => ({
    height: `${height.value}%`,
    backgroundColor: minutes > 0 ? colors.accentTeal : colors.bgRaised,
  }));

  return (
    <View style={styles.sparkCol}>
      <View style={styles.sparkTrack}>
        <Animated.View style={[styles.sparkFill, fillStyle]} />
      </View>
      <Text style={styles.sparkLabel}>{label}</Text>
    </View>
  );
}

function Meta({
  icon,
  text,
}: {
  icon: 'xp' | 'streak' | 'gold' | 'flee';
  text: string;
}) {
  return (
    <View style={styles.metaItem}>
      <GuildIcon name={icon} size={14} color={colors.inkMuted} />
      <Text style={styles.hint}>{text}</Text>
    </View>
  );
}

function AnimatedBar({
  label,
  minutes,
  max,
  color,
}: {
  label: string;
  minutes: number;
  max: number;
  color: string;
}) {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withTiming((minutes / max) * 100, { duration: 450 });
  }, [minutes, max, width]);
  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
    backgroundColor: color,
  }));

  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, fillStyle]} />
      </View>
      <Text style={styles.barValue}>{minutes}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  label: { ...typography.caption, color: colors.inkMuted },
  value: { ...typography.title, color: colors.accentTeal, fontSize: 36 },
  hint: { ...typography.caption, color: colors.inkMuted },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  section: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  sparkRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    height: 120,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  sparkCol: { flex: 1, alignItems: 'center', gap: 6, height: '100%' },
  sparkTrack: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    backgroundColor: colors.bgDeep,
    borderRadius: 6,
    overflow: 'hidden',
  },
  sparkFill: {
    width: '100%',
    borderRadius: 6,
  },
  sparkLabel: { ...typography.caption, color: colors.inkMuted, fontSize: 11 },
  compareRow: { gap: spacing.sm },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    ...typography.caption,
    color: colors.ink,
    width: 72,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    backgroundColor: colors.bgPanel,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
  },
  barValue: {
    ...typography.caption,
    color: colors.inkMuted,
    width: 36,
    textAlign: 'right',
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  emptyTitle: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  lastEnemy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  lastName: {
    ...typography.body,
    color: colors.ink,
  },
});
