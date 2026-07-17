import { StyleSheet, View } from 'react-native';
import { AlarmGate } from './AlarmGate';
import { ResultOverlay } from './CombatFx';
import { LootCollectOverlay } from './LootCollectOverlay';
import { useDatabase } from '../db/DatabaseProvider';
import { useSession } from '../session/SessionProvider';

/** Global alarm + loot + level-up so result is never stuck on another tab. */
export function GlobalLootHost() {
  const { player } = useDatabase();
  const {
    phase,
    alarmKind,
    result,
    levelsGainedFlash,
    clearLevelsGainedFlash,
    dismissAlarm,
    claimXp,
    claimGold,
    claimDrop,
    claimAll,
    dismissResult,
  } = useSession();

  if (phase === 'alarm' && alarmKind) {
    return (
      <View style={styles.alarmHost} pointerEvents="box-none">
        <AlarmGate kind={alarmKind} onDismiss={() => void dismissAlarm()} />
      </View>
    );
  }

  if (levelsGainedFlash > 0) {
    const newLevel = player?.level ?? 1;
    return (
      <View style={styles.host} pointerEvents="box-none">
        <ResultOverlay
          kind="levelup"
          title={`Nível ${newLevel}!`}
          lines={[`Você subiu ${levelsGainedFlash} nível(is).`]}
          onContinue={clearLevelsGainedFlash}
        />
      </View>
    );
  }

  if (phase !== 'result' || !result) return null;

  const resultTitle =
    result.kind === 'flee'
      ? 'Fuga!'
      : result.levelsGainedPreview
        ? `Vitória! (até Nv. +${result.levelsGainedPreview})`
        : result.status === 'suspect'
          ? 'Vitória suspeita'
          : 'Vitória!';

  return (
    <View style={styles.host} pointerEvents="box-none">
      <LootCollectOverlay
        title={resultTitle}
        subtitle={
          result.kind === 'victory'
            ? `${result.enemy.name} no bestiário`
            : 'XP parcial — sem ouro'
        }
        pending={result.pending}
        dropName={result.dropName}
        onClaimXp={() => void claimXp()}
        onClaimGold={() => void claimGold()}
        onClaimDrop={() => void claimDrop()}
        onClaimAll={() => void claimAll()}
        onContinue={() => void dismissResult()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    elevation: 100,
  },
  alarmHost: {
    ...StyleSheet.absoluteFill,
    zIndex: 200,
    elevation: 200,
  },
});
