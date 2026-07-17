import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AvatarStack,
  EncounterBanner,
  EnemySprite,
} from '../components/CombatFx';
import { FocusEventLog } from '../components/FocusEventLog';
import { AmbientBar } from '../components/AmbientBar';
import { PreparePanel } from '../components/PreparePanel';
import { Screen } from '../components/Screen';
import { Chip, ChipRow, PrimaryButton, StepperRow } from '../components/Ui';
import { getFlavoredSpell } from '../content/themes';
import { useDatabase } from '../db/DatabaseProvider';
import type { ItemRow, PomodoroType, WorkTag } from '../db/types';
import {
  PRESETS,
  WORK_TAGS,
  workTagLabel,
  clampCustomBreak,
  clampCustomFocus,
} from '../domain';
import { useSession } from '../session/SessionProvider';
import { colors, spacing, typography, useThemeColors } from '../theme';

export function TimerScreen() {
  const { player, items, mercenaries, unlocks } = useDatabase();
  const {
    phase,
    pomodoroType,
    tag,
    customFocus,
    customShortBreak,
    customLongBreak,
    remainingLabel,
    enemy,
    backgroundSeconds,
    sessionEvents,
    preparedSpellId,
    setPomodoroType,
    setTag,
    setCustomFocus,
    setCustomShortBreak,
    setCustomLongBreak,
    startFocus,
    skipEncounter,
    cancelFocus,
    skipBreak,
    focusMinutesForType,
  } = useSession();

  useEffect(() => {
    if (pomodoroType === 'ritual' && !unlocks.has('mode_ritual')) {
      setPomodoroType('classic');
    }
  }, [pomodoroType, unlocks, setPomodoroType]);

  const [prepOpen, setPrepOpen] = useState(false);
  const [skipReady, setSkipReady] = useState(false);
  const equipped = resolveEquipped(player, items);
  const activeMerc = mercenaries.find((m) => m.id === player?.activeMercenaryId);
  const activeSpell = getFlavoredSpell(preparedSpellId);
  const themeColors = useThemeColors();
  const themed = useMemo(
    () =>
      StyleSheet.create({
        timerBlock: {
          alignItems: 'center',
          paddingVertical: spacing.lg,
          paddingHorizontal: spacing.md,
          gap: spacing.md,
          backgroundColor: themeColors.bgPanel,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: themeColors.borderSubtle,
        },
        phaseLabel: {
          ...typography.caption,
          color: themeColors.inkMuted,
          textTransform: 'uppercase',
          letterSpacing: 1,
        },
        timer: {
          fontFamily: typography.timer.fontFamily,
          fontSize: typography.timer.fontSize,
          color: themeColors.timerFace,
          letterSpacing: 2,
        },
        partyChip: {
          ...typography.caption,
          color: themeColors.accentGold,
          fontFamily: 'SourceSans3_600SemiBold',
          textAlign: 'center',
          paddingHorizontal: spacing.md,
        },
      }),
    [themeColors],
  );

  const flash = useSharedValue(0);
  useEffect(() => {
    const last = sessionEvents[sessionEvents.length - 1];
    if (!last || last.kind === 'neutral') return;
    flash.value = withSequence(
      withTiming(last.kind === 'good' ? 0.35 : 0.45, { duration: 120 }),
      withTiming(0, { duration: 420 }),
    );
  }, [sessionEvents, flash]);

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.value,
    backgroundColor:
      sessionEvents[sessionEvents.length - 1]?.kind === 'bad'
        ? colors.accentCoral
        : colors.accentTeal,
  }));

  useEffect(() => {
    if (phase !== 'encounter') {
      setSkipReady(false);
      return;
    }
    const t = setTimeout(() => setSkipReady(true), 1000);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <Screen title="Guilda do Foco" scroll>
      <View style={themed.timerBlock}>
        <Text style={themed.phaseLabel}>
          {phase === 'break'
            ? 'Pausa'
            : phase === 'focus'
              ? 'Foco'
              : phase === 'encounter'
                ? 'Encontro'
                : phase === 'alarm'
                  ? 'Alarme'
                  : phase === 'result'
                    ? 'Saque'
                    : 'Pronto'}
        </Text>
        <Text style={themed.timer}>
          {phase === 'idle' || phase === 'encounter'
            ? formatPreview(focusMinutesForType())
            : remainingLabel}
        </Text>
        <AmbientBar />
        {(activeMerc || activeSpell) &&
        (phase === 'idle' || phase === 'focus' || phase === 'encounter') ? (
          <Text style={themed.partyChip}>
            {[activeMerc ? `Grupo: ${activeMerc.name}` : null, activeSpell ? activeSpell.name : null]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        ) : null}
        {backgroundSeconds > 0 && phase === 'focus' ? (
          <Text style={styles.warn}>
            Fora do app: {backgroundSeconds}s
            {backgroundSeconds > 60 ? ' (sessão suspeita)' : ''}
          </Text>
        ) : null}
        {phase === 'break' ? (
          <Text style={styles.disciplineHint}>
            Completar a pausa = +8% ouro na próxima vitória
          </Text>
        ) : null}
      </View>

      {phase === 'encounter' && enemy ? (
        <>
          <EncounterBanner name={enemy.name} rarity={enemy.rarity} />
          {skipReady ? (
            <PrimaryButton label="Pular encontro" onPress={skipEncounter} />
          ) : null}
        </>
      ) : null}

      <View style={styles.stage}>
        <Animated.View style={[styles.flash, flashStyle]} pointerEvents="none" />
        <AvatarStack
          name={player?.name ?? 'Você'}
          equipped={equipped}
          companionMercId={activeMerc?.id}
          companionName={activeMerc?.name}
          spellId={preparedSpellId}
        />
        {enemy && phase !== 'break' ? (
          <EnemySprite
            name={enemy.name}
            rarity={enemy.rarity}
            enemyId={enemy.id}
            defeated={phase === 'result'}
          />
        ) : phase === 'break' ? (
          <View style={styles.enemyPlaceholder}>
            <Text style={styles.hint}>Descanso da guilda</Text>
          </View>
        ) : (
          <View style={styles.enemyPlaceholder}>
            <Text style={styles.hint}>Inimigo aparece ao iniciar</Text>
          </View>
        )}
      </View>

      {phase === 'focus' ? <FocusEventLog events={sessionEvents} /> : null}

      {phase === 'idle' ? (
        <>
          <Text style={styles.section}>Tipo</Text>
          <ChipRow>
            {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>)
              .filter((key) => key !== 'ritual' || unlocks.has('mode_ritual'))
              .map((key) => (
              <Chip
                key={key}
                label={PRESETS[key].label}
                selected={pomodoroType === key}
                onPress={() => setPomodoroType(key)}
              />
            ))}
            <Chip
              label="Personalizado"
              selected={pomodoroType === 'custom'}
              onPress={() => setPomodoroType('custom' satisfies PomodoroType)}
            />
          </ChipRow>

          {pomodoroType === 'custom' ? (
            <View style={styles.customBlock}>
              <StepperRow
                label="Foco"
                value={customFocus}
                min={5}
                max={90}
                onDec={() => setCustomFocus(clampCustomFocus(customFocus - 5))}
                onInc={() => setCustomFocus(clampCustomFocus(customFocus + 5))}
              />
              <StepperRow
                label="Pausa curta"
                value={customShortBreak}
                min={1}
                max={60}
                onDec={() => setCustomShortBreak(clampCustomBreak(customShortBreak - 1))}
                onInc={() => setCustomShortBreak(clampCustomBreak(customShortBreak + 1))}
              />
              <StepperRow
                label="Pausa longa"
                value={customLongBreak}
                min={1}
                max={60}
                onDec={() => setCustomLongBreak(clampCustomBreak(customLongBreak - 1))}
                onInc={() => setCustomLongBreak(clampCustomBreak(customLongBreak + 1))}
              />
            </View>
          ) : null}

          <Text style={styles.section}>Tag</Text>
          <ChipRow>
            {WORK_TAGS.map((t) => (
              <Chip
                key={t}
                label={workTagLabel(t)}
                selected={tag === t}
                onPress={() => setTag(t satisfies WorkTag)}
              />
            ))}
          </ChipRow>

          <PreparePanel expanded={prepOpen} onToggle={() => setPrepOpen((v) => !v)} />

          <PrimaryButton
            label={`Iniciar · ${focusMinutesForType()} min`}
            onPress={() => void startFocus()}
          />
        </>
      ) : null}

      {phase === 'focus' ? (
        <PrimaryButton label="Fugir (cancelar)" danger onPress={() => void cancelFocus()} />
      ) : null}

      {phase === 'break' ? (
        <PrimaryButton label="Pular pausa" onPress={() => void skipBreak()} />
      ) : null}
    </Screen>
  );
}

function formatPreview(minutes: number): string {
  const m = String(minutes).padStart(2, '0');
  return `${m}:00`;
}

function resolveEquipped(
  player: ReturnType<typeof useDatabase>['player'],
  items: ItemRow[],
) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return {
    weapon: player?.equippedWeaponId ? byId.get(player.equippedWeaponId) : undefined,
    shield: player?.equippedShieldId ? byId.get(player.equippedShieldId) : undefined,
    cape: player?.equippedCapeId ? byId.get(player.equippedCapeId) : undefined,
    accessory: player?.equippedAccessoryId
      ? byId.get(player.equippedAccessoryId)
      : undefined,
  };
}

const styles = StyleSheet.create({
  disciplineHint: {
    ...typography.caption,
    color: colors.accentSky,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  warn: {
    ...typography.caption,
    color: colors.accentCoral,
  },
  stage: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    minHeight: 150,
    position: 'relative',
  },
  flash: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
  },
  enemyPlaceholder: {
    width: 110,
    height: 120,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.bgRaised,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  hint: {
    ...typography.caption,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  section: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: spacing.sm,
  },
  customBlock: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
