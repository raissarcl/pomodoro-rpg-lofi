import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useGuildModal } from '../components/GuildModal';
import type { FocusEventInstance, SessionEventMods } from '../content/focusEvents';
import {
  applyEventToMods,
  emptySessionMods,
  eventCountForMinutes,
} from '../content/focusEvents';
import type { SpellId } from '../content/spells';
import { getSpell } from '../content/spells';
import { useDatabase } from '../db/DatabaseProvider';
import {
  claimAllLoot,
  claimLootPart,
  equippedIdSet,
  findOpenSession,
  getFocusCycleCount,
  getLastSessionStatus,
  getMeta,
  insertSession,
  isPendingFullyClaimed,
  itemXpBonus,
  loadPendingLoot,
  markBreakCompleted,
  setMeta,
  softSettleFocusSession,
} from '../db/gameActions';
import type { EnemyRow, PendingLoot, PomodoroType, WorkTag } from '../db/types';
import {
  CUSTOM_DEFAULTS,
  PRESETS,
  clampCustomBreak,
  clampCustomFocus,
  formatEquippedTotals,
  formatMmSs,
  itemEventLuck,
  itemGoldBonus,
  itemSpellPower,
  pickEnemy,
  rollFocusEvent,
} from '../domain';
import {
  cancelFocusNotifications,
  schedulePhaseEndNotification,
} from '../notifications/schedule';
import {
  getAlarmSoundEnabled,
  restartAlarm,
  setAlarmSoundEnabled as applyAlarmSoundFlag,
  startAlarm,
  stopAlarm,
} from '../audio/alarm';
import {
  getAmbientEnabled,
  getAmbientMuted,
  getAmbientTrackId,
  nextAmbientTrack,
  prevAmbientTrack,
  setAmbientEnabled as applyAmbientEnabled,
  setAmbientMuted as applyAmbientMuted,
  setAmbientTrackId as applyAmbientTrackId,
  startAmbient,
  stopAmbient,
  toggleAmbientMute,
  previewAmbientSample,
} from '../audio/ambient';
import {
  DEFAULT_AMBIENT_TRACK,
  getAmbientTrack,
  type AmbientTrackId,
} from '../content/ambientTracks';

export type Phase = 'idle' | 'encounter' | 'focus' | 'result' | 'break' | 'alarm';

export type AlarmKind = 'focus' | 'break';

export type ResultPayload = {
  kind: 'victory' | 'flee';
  status: PendingLoot['status'];
  enemy: EnemyRow;
  pending: PendingLoot;
  levelsGainedPreview: number;
  dropName: string | null;
};

type SessionContextValue = {
  phase: Phase;
  alarmKind: AlarmKind | null;
  pomodoroType: PomodoroType;
  tag: WorkTag;
  customFocus: number;
  customShortBreak: number;
  customLongBreak: number;
  remainingSeconds: number;
  remainingLabel: string;
  enemy: EnemyRow | null;
  result: ResultPayload | null;
  backgroundSeconds: number;
  sessionEvents: FocusEventInstance[];
  preparedSpellId: SpellId | null;
  hasUnclaimedLoot: boolean;
  levelsGainedFlash: number;
  alarmSoundEnabled: boolean;
  setAlarmSoundEnabled: (enabled: boolean) => void;
  ambientEnabled: boolean;
  setAmbientEnabled: (enabled: boolean) => void;
  ambientMuted: boolean;
  ambientTrackId: AmbientTrackId;
  ambientTrackTitle: string;
  toggleAmbientMute: () => Promise<void>;
  nextAmbientTrack: () => Promise<void>;
  prevAmbientTrack: () => Promise<void>;
  previewAmbientSample: () => Promise<void>;
  clearLevelsGainedFlash: () => void;
  setPomodoroType: (t: PomodoroType) => void;
  setTag: (t: WorkTag) => void;
  setCustomFocus: (n: number) => void;
  setCustomShortBreak: (n: number) => void;
  setCustomLongBreak: (n: number) => void;
  startFocus: () => Promise<void>;
  skipEncounter: () => void;
  cancelFocus: () => Promise<void>;
  dismissAlarm: () => Promise<void>;
  dismissResult: () => Promise<void>;
  skipBreak: () => Promise<void>;
  claimXp: () => Promise<void>;
  claimGold: () => Promise<void>;
  claimDrop: () => Promise<void>;
  claimAll: () => Promise<void>;
  focusMinutesForType: () => number;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export const ENCOUNTER_HOLD_MS = 2800;
const CUSTOM_PREFS_KEY = 'custom_timer_prefs';
const ALARM_SOUND_KEY = 'alarm_sound_enabled';
const AMBIENT_ENABLED_KEY = 'ambient_enabled';
const AMBIENT_TRACK_KEY = 'ambient_track_id';
const AMBIENT_MUTED_KEY = 'ambient_muted';

export function SessionProvider({ children }: { children: ReactNode }) {
  const { db, player, items, enemies, mercenaries, refresh, unlocks } = useDatabase();
  const { showAlert } = useGuildModal();

  const [phase, setPhase] = useState<Phase>('idle');
  const [alarmKind, setAlarmKind] = useState<AlarmKind | null>(null);
  const [pomodoroType, setPomodoroType] = useState<PomodoroType>('classic');
  const [tag, setTag] = useState<WorkTag>('codigo');
  const [customFocus, setCustomFocusState] = useState<number>(CUSTOM_DEFAULTS.focusMinutes);
  const [customShortBreak, setCustomShortBreakState] = useState<number>(
    CUSTOM_DEFAULTS.shortBreakMinutes,
  );
  const [customLongBreak, setCustomLongBreakState] = useState<number>(
    CUSTOM_DEFAULTS.longBreakMinutes,
  );
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [enemy, setEnemy] = useState<EnemyRow | null>(null);
  const [result, setResult] = useState<ResultPayload | null>(null);
  const [backgroundSeconds, setBackgroundSeconds] = useState(0);
  const [sessionEvents, setSessionEvents] = useState<FocusEventInstance[]>([]);
  const preparedSpellId = useMemo((): SpellId | null => {
    const id = player?.activeSpellId;
    if (!id) return null;
    return getSpell(id as SpellId) ? (id as SpellId) : null;
  }, [player?.activeSpellId]);
  const [levelsGainedFlash, setLevelsGainedFlash] = useState(0);
  const [alarmSoundEnabled, setAlarmSoundEnabledState] = useState(true);
  const [ambientEnabled, setAmbientEnabledState] = useState(true);
  const [ambientMuted, setAmbientMutedState] = useState(false);
  const [ambientTrackId, setAmbientTrackIdState] =
    useState<AmbientTrackId>(DEFAULT_AMBIENT_TRACK);
  const [bootDone, setBootDone] = useState(false);

  const sessionIdRef = useRef<number | null>(null);
  const endsAtRef = useRef<number | null>(null);
  const bgStartedRef = useRef<number | null>(null);
  const bgAccumRef = useRef(0);
  const phaseRef = useRef<Phase>('idle');
  const focusMinutesRef = useRef(25);
  const enemyRef = useRef<EnemyRow | null>(null);
  const typeRef = useRef<PomodoroType>('classic');
  const finishingRef = useRef(false);
  const eventModsRef = useRef<SessionEventMods>(emptySessionMods());
  const preparedSpellRef = useRef<SpellId | null>(null);
  const eventTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const encounterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStartRef = useRef<null | (() => Promise<void>)>(null);

  const playerRef = useRef(player);
  const itemsRef = useRef(items);
  const refreshRef = useRef(refresh);
  const mercenariesRef = useRef(mercenaries);
  playerRef.current = player;
  itemsRef.current = items;
  refreshRef.current = refresh;
  mercenariesRef.current = mercenaries;
  preparedSpellRef.current = preparedSpellId;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearEventTimers = useCallback(() => {
    for (const t of eventTimersRef.current) clearTimeout(t);
    eventTimersRef.current = [];
  }, []);

  const persistCustom = useCallback(
    async (focus: number, shortB: number, longB: number) => {
      await setMeta(
        db,
        CUSTOM_PREFS_KEY,
        JSON.stringify({ focus, shortBreak: shortB, longBreak: longB }),
      );
    },
    [db],
  );

  const setCustomFocus = useCallback(
    (n: number) => {
      const v = clampCustomFocus(n);
      setCustomFocusState(v);
      void persistCustom(v, customShortBreak, customLongBreak);
    },
    [persistCustom, customShortBreak, customLongBreak],
  );

  const setCustomShortBreak = useCallback(
    (n: number) => {
      const v = clampCustomBreak(n);
      setCustomShortBreakState(v);
      void persistCustom(customFocus, v, customLongBreak);
    },
    [persistCustom, customFocus, customLongBreak],
  );

  const setCustomLongBreak = useCallback(
    (n: number) => {
      const v = clampCustomBreak(n);
      setCustomLongBreakState(v);
      void persistCustom(customFocus, customShortBreak, v);
    },
    [persistCustom, customFocus, customShortBreak],
  );

  const setAlarmSoundEnabled = useCallback(
    (enabled: boolean) => {
      setAlarmSoundEnabledState(enabled);
      applyAlarmSoundFlag(enabled);
      void setMeta(db, ALARM_SOUND_KEY, enabled ? '1' : '0');
    },
    [db],
  );

  const setAmbientEnabled = useCallback(
    (value: boolean) => {
      setAmbientEnabledState(value);
      applyAmbientEnabled(value);
      void setMeta(db, AMBIENT_ENABLED_KEY, value ? '1' : '0');
      if (value && (phaseRef.current === 'focus' || phaseRef.current === 'break')) {
        void startAmbient();
      }
    },
    [db],
  );

  const handleToggleAmbientMute = useCallback(async () => {
    const next = await toggleAmbientMute();
    setAmbientMutedState(next);
    void setMeta(db, AMBIENT_MUTED_KEY, next ? '1' : '0');
  }, [db]);

  const handleNextAmbientTrack = useCallback(async () => {
    const id = await nextAmbientTrack();
    setAmbientTrackIdState(id);
    applyAmbientTrackId(id);
    void setMeta(db, AMBIENT_TRACK_KEY, id);
  }, [db]);

  const handlePrevAmbientTrack = useCallback(async () => {
    const id = await prevAmbientTrack();
    setAmbientTrackIdState(id);
    applyAmbientTrackId(id);
    void setMeta(db, AMBIENT_TRACK_KEY, id);
  }, [db]);

  const handlePreviewAmbientSample = useCallback(async () => {
    await previewAmbientSample(3000);
  }, []);

  // Sync ambient playback with phase
  useEffect(() => {
    if (phase === 'focus' || phase === 'break') {
      void startAmbient();
    } else {
      void stopAmbient();
    }
  }, [phase]);

  // Boot: custom prefs, pending loot, open session resume
  useEffect(() => {
    if (bootDone || enemies.length === 0) return;
    let cancelled = false;

    void (async () => {
      const rawAlarm = await getMeta(db, ALARM_SOUND_KEY);
      if (rawAlarm != null) {
        const enabled = rawAlarm !== '0';
        setAlarmSoundEnabledState(enabled);
        applyAlarmSoundFlag(enabled);
      } else {
        applyAlarmSoundFlag(getAlarmSoundEnabled());
      }

      const rawAmbient = await getMeta(db, AMBIENT_ENABLED_KEY);
      if (rawAmbient != null) {
        const on = rawAmbient !== '0';
        setAmbientEnabledState(on);
        applyAmbientEnabled(on);
      } else {
        applyAmbientEnabled(getAmbientEnabled());
      }

      const rawTrack = await getMeta(db, AMBIENT_TRACK_KEY);
      if (rawTrack) {
        const track = getAmbientTrack(rawTrack);
        setAmbientTrackIdState(track.id);
        applyAmbientTrackId(track.id);
      }

      const rawMuted = await getMeta(db, AMBIENT_MUTED_KEY);
      if (rawMuted != null) {
        const m = rawMuted === '1';
        setAmbientMutedState(m);
        applyAmbientMuted(m);
      } else {
        applyAmbientMuted(getAmbientMuted());
      }

      const rawCustom = await getMeta(db, CUSTOM_PREFS_KEY);
      if (rawCustom) {
        try {
          const parsed = JSON.parse(rawCustom) as {
            focus?: number;
            shortBreak?: number;
            longBreak?: number;
          };
          if (parsed.focus != null) setCustomFocusState(clampCustomFocus(parsed.focus));
          if (parsed.shortBreak != null) {
            setCustomShortBreakState(clampCustomBreak(parsed.shortBreak));
          }
          if (parsed.longBreak != null) {
            setCustomLongBreakState(clampCustomBreak(parsed.longBreak));
          }
        } catch {
          // ignore
        }
      }

      const pending = await loadPendingLoot(db);
      if (!cancelled && pending && !isPendingFullyClaimed(pending)) {
        const enemyRow = enemies.find((e) => e.id === pending.enemyId) ?? null;
        if (enemyRow) {
          const drop = pending.dropItemId
            ? items.find((i) => i.id === pending.dropItemId) ?? null
            : null;
          setEnemy(enemyRow);
          enemyRef.current = enemyRow;
          sessionIdRef.current = pending.sessionId;
          setResult({
            kind: pending.kind,
            status: pending.status,
            enemy: enemyRow,
            pending,
            levelsGainedPreview: pending.levelsGainedPreview,
            dropName: drop?.name ?? null,
          });
          setPhase('result');
          setBootDone(true);
          return;
        }
      }

      const open = await findOpenSession(db);
      if (cancelled || !open) {
        setBootDone(true);
        return;
      }

      const enemyRow = enemies.find((e) => e.id === open.enemyId) ?? null;
      if (!enemyRow || !playerRef.current) {
        setBootDone(true);
        return;
      }

      showAlert({
        title: 'Expedição em andamento',
        message: 'O app foi fechado no meio de um foco. Retomar o timer ou abandonar (fuga)?',
        buttons: [
          {
            text: 'Abandonar',
            style: 'destructive',
            onPress: () => {
              void (async () => {
                sessionIdRef.current = open.id;
                enemyRef.current = enemyRow;
                focusMinutesRef.current = open.plannedMinutes;
                typeRef.current = open.pomodoroType;
                bgAccumRef.current = open.backgroundSeconds;
                setEnemy(enemyRow);
                setPomodoroType(open.pomodoroType);
                setTag(open.tag);
                finishingRef.current = false;
                await completeFocusRef.current(true);
                setBootDone(true);
              })();
            },
          },
          {
            text: 'Retomar',
            onPress: () => {
              const startedMs = new Date(open.startedAt).getTime();
              const totalSeconds = open.plannedMinutes * 60;
              const elapsed = Math.floor((Date.now() - startedMs) / 1000);
              const left = Math.max(1, totalSeconds - elapsed);
              sessionIdRef.current = open.id;
              enemyRef.current = enemyRow;
              focusMinutesRef.current = open.plannedMinutes;
              typeRef.current = open.pomodoroType;
              bgAccumRef.current = open.backgroundSeconds;
              setEnemy(enemyRow);
              setPomodoroType(open.pomodoroType);
              setTag(open.tag);
              endsAtRef.current = Date.now() + left * 1000;
              setRemainingSeconds(left);
              setBackgroundSeconds(open.backgroundSeconds);
              setPhase('focus');
              scheduleFocusEventsRef.current(left, Math.max(1, Math.ceil(left / 60)));
              void activateKeepAwakeAsync('focus');
              void schedulePhaseEndNotification(
                left,
                'Expedição concluída!',
                `${enemyRow.name} foi enfrentado. Volte à Guilda do Foco.`,
              );
              setBootDone(true);
            },
          },
        ],
      });
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot once when catalogs ready
  }, [db, enemies, items, bootDone, showAlert]);

  const focusMinutesForType = useCallback(() => {
    if (pomodoroType === 'custom') return customFocus;
    return PRESETS[pomodoroType].focusMinutes;
  }, [pomodoroType, customFocus]);

  const scheduleFocusEvents = useCallback(
    (totalSeconds: number, minutes: number) => {
      clearEventTimers();
      eventModsRef.current = emptySessionMods();
      setSessionEvents([]);

      const count = eventCountForMinutes(minutes);
      const currentPlayer = playerRef.current;
      if (!currentPlayer) return;

      const ids = equippedIdSet(currentPlayer);
      const luck = itemEventLuck(ids, itemsRef.current);
      const spellPower = itemSpellPower(ids, itemsRef.current);
      const spell = getSpell(preparedSpellRef.current);
      const merc =
        mercenariesRef.current.find((m) => m.id === currentPlayer.activeMercenaryId) ?? null;

      for (let i = 1; i <= count; i++) {
        const fraction = i / (count + 1);
        const delayMs = Math.floor(totalSeconds * fraction * 1000);
        const timer = setTimeout(() => {
          if (phaseRef.current !== 'focus') return;
          const left = endsAtRef.current
            ? Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000))
            : 0;
          const evt = rollFocusEvent(
            { eventLuck: luck, spell, spellPower, mercenary: merc },
            left,
          );
          eventModsRef.current = applyEventToMods(eventModsRef.current, evt);
          setSessionEvents((prev) => [...prev, evt]);
        }, delayMs);
        eventTimersRef.current.push(timer);
      }
    },
    [clearEventTimers],
  );

  const scheduleFocusEventsRef = useRef(scheduleFocusEvents);
  scheduleFocusEventsRef.current = scheduleFocusEvents;

  const beginFocusAfterEncounter = useCallback(
    async (params: {
      minutes: number;
      chosen: EnemyRow;
      type: PomodoroType;
      workTag: WorkTag;
    }) => {
      const { minutes, chosen, type, workTag } = params;
      const sessionId = await insertSession(db, {
        startedAt: new Date().toISOString(),
        plannedMinutes: minutes,
        pomodoroType: type,
        tag: workTag,
        enemyId: chosen.id,
      });
      sessionIdRef.current = sessionId;

      const totalSeconds = minutes * 60;
      endsAtRef.current = Date.now() + totalSeconds * 1000;
      setRemainingSeconds(totalSeconds);
      setPhase('focus');
      scheduleFocusEvents(totalSeconds, minutes);
      await activateKeepAwakeAsync('focus');
      await schedulePhaseEndNotification(
        totalSeconds,
        'Expedição concluída!',
        `${chosen.name} foi enfrentado. Volte à Guilda do Foco.`,
      );
    },
    [db, scheduleFocusEvents],
  );

  const completeFocus = useCallback(
    async (cancelled: boolean) => {
      if (finishingRef.current) return;
      const currentPlayer = playerRef.current;
      const currentEnemy = enemyRef.current;
      if (!currentPlayer || !currentEnemy || sessionIdRef.current == null) return;
      finishingRef.current = true;
      clearEventTimers();
      if (encounterTimerRef.current) {
        clearTimeout(encounterTimerRef.current);
        encounterTimerRef.current = null;
      }

      if (bgStartedRef.current) {
        bgAccumRef.current += Math.floor((Date.now() - bgStartedRef.current) / 1000);
        bgStartedRef.current = null;
      }

      await cancelFocusNotifications();
      deactivateKeepAwake();
      endsAtRef.current = null;

      try {
        const merc =
          mercenariesRef.current.find((m) => m.id === currentPlayer.activeMercenaryId) ??
          null;

        const mods = eventModsRef.current;
        const ids = equippedIdSet(currentPlayer);
        const gearSummary = formatEquippedTotals(ids, itemsRef.current);
        const spell = getSpell(preparedSpellRef.current);
        const eventLines = sessionEventsRef.current.slice(-5).map((e) => e.text);
        const xpPct = Math.round((mods.xpMult - 1) * 100);
        const goldPct = Math.round((mods.goldMult - 1) * 100);
        const parts: string[] = [];
        if (xpPct !== 0) parts.push(`${xpPct > 0 ? '+' : ''}${xpPct}% XP (eventos)`);
        if (goldPct !== 0) parts.push(`${goldPct > 0 ? '+' : ''}${goldPct}% ouro (eventos)`);
        if (spell) parts.push(spell.name);
        if (itemXpBonus(currentPlayer, itemsRef.current) > 0 || itemGoldBonus(ids, itemsRef.current) > 0) {
          parts.push(`Gear: ${gearSummary}`);
        }
        const eventSummary = parts.length > 0 ? parts.join(' · ') : null;

        const settle = await softSettleFocusSession({
          db,
          sessionId: sessionIdRef.current,
          player: currentPlayer,
          items: itemsRef.current,
          enemy: currentEnemy,
          mercenary: merc,
          focusMinutes: focusMinutesRef.current,
          pomodoroType: typeRef.current,
          backgroundSeconds: bgAccumRef.current,
          cancelled,
          eventMods: mods,
          preparedSpellId: preparedSpellRef.current,
          eventSummary,
          eventLines,
          gearSummary: gearSummary === 'Sem bônus numérico' ? null : gearSummary,
        });

        await refreshRef.current();
        setBackgroundSeconds(bgAccumRef.current);
        setResult({
          kind: settle.kind,
          status: settle.status,
          enemy: settle.enemy,
          pending: settle.pending,
          levelsGainedPreview: settle.levelsGainedPreview,
          dropName: settle.droppedItem?.name ?? null,
        });
        if (cancelled) {
          setAlarmKind(null);
          setPhase('result');
        } else {
          setAlarmKind('focus');
          setPhase('alarm');
          void startAlarm();
        }
      } finally {
        finishingRef.current = false;
      }
    },
    [db, clearEventTimers],
  );

  const completeFocusRef = useRef(completeFocus);
  completeFocusRef.current = completeFocus;

  const sessionEventsRef = useRef(sessionEvents);
  sessionEventsRef.current = sessionEvents;

  useEffect(() => {
    if (phase !== 'focus' && phase !== 'break') return;

    const id = setInterval(() => {
      if (!endsAtRef.current) return;
      const left = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left > 0) return;

      endsAtRef.current = null;
      const current = phaseRef.current;
      if (current === 'focus') {
        void completeFocusRef.current(false);
      } else if (current === 'break') {
        void (async () => {
          await markBreakCompleted(db, true);
          await cancelFocusNotifications();
          deactivateKeepAwake();
          setAlarmKind('break');
          setPhase('alarm');
          void startAlarm();
        })();
      }
    }, 250);

    return () => clearInterval(id);
  }, [phase, db]);

  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'active' && phaseRef.current === 'alarm') {
        void restartAlarm();
        return;
      }
      if (
        state === 'active' &&
        (phaseRef.current === 'focus' || phaseRef.current === 'break')
      ) {
        void startAmbient();
      }
      if (phaseRef.current !== 'focus') return;
      if (state !== 'active') {
        bgStartedRef.current = Date.now();
      } else if (bgStartedRef.current) {
        const delta = Math.floor((Date.now() - bgStartedRef.current) / 1000);
        bgAccumRef.current += delta;
        setBackgroundSeconds(bgAccumRef.current);
        bgStartedRef.current = null;
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, []);

  const startFocus = useCallback(async () => {
    if (!player || enemies.length === 0 || phase !== 'idle') return;

    const minutes = focusMinutesForType();
    focusMinutesRef.current = minutes;
    typeRef.current = pomodoroType;

    const merc =
      mercenaries.find((m) => m.id === player.activeMercenaryId) ?? null;

    const lastStatus = await getLastSessionStatus(db);
    const chosen = pickEnemy({
      enemies,
      pomodoroType,
      focusMinutes: minutes,
      tag,
      lastSessionStatus: lastStatus,
      uncommonWeightMult: merc?.uncommonWeightMult ?? 1,
      unlocks,
    });

    setEnemy(chosen);
    enemyRef.current = chosen;
    setPhase('encounter');
    setResult(null);
    setSessionEvents([]);
    eventModsRef.current = emptySessionMods();
    bgAccumRef.current = 0;
    setBackgroundSeconds(0);
    finishingRef.current = false;

    const startBody = async () => {
      if (phaseRef.current !== 'encounter') return;
      await beginFocusAfterEncounter({
        minutes,
        chosen,
        type: pomodoroType,
        workTag: tag,
      });
    };
    pendingStartRef.current = startBody;

    if (encounterTimerRef.current) clearTimeout(encounterTimerRef.current);
    encounterTimerRef.current = setTimeout(() => {
      encounterTimerRef.current = null;
      void startBody();
    }, ENCOUNTER_HOLD_MS);
  }, [
    player,
    enemies,
    mercenaries,
    phase,
    focusMinutesForType,
    db,
    pomodoroType,
    tag,
    unlocks,
    beginFocusAfterEncounter,
  ]);

  const skipEncounter = useCallback(() => {
    if (phaseRef.current !== 'encounter') return;
    if (encounterTimerRef.current) {
      clearTimeout(encounterTimerRef.current);
      encounterTimerRef.current = null;
    }
    const fn = pendingStartRef.current;
    pendingStartRef.current = null;
    if (fn) void fn();
  }, []);

  const cancelFocus = useCallback(async () => {
    if (phase !== 'focus') return;
    await completeFocus(true);
  }, [phase, completeFocus]);

  const dismissAlarm = useCallback(async () => {
    if (phase !== 'alarm') return;
    await stopAlarm();
    const kind = alarmKind;
    setAlarmKind(null);
    if (kind === 'break') {
      setEnemy(null);
      enemyRef.current = null;
      sessionIdRef.current = null;
      setSessionEvents([]);
      setPhase('idle');
      return;
    }
    setPhase('result');
  }, [phase, alarmKind]);

  const updatePendingInResult = useCallback((pending: PendingLoot) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            pending,
          }
        : prev,
    );
  }, []);

  const claimXp = useCallback(async () => {
    if (!playerRef.current || !result) return;
    const res = await claimLootPart(db, playerRef.current, itemsRef.current, 'xp');
    await refreshRef.current();
    if (res.levelsGained > 0) setLevelsGainedFlash(res.levelsGained);
    if (res.pending) updatePendingInResult(res.pending);
  }, [db, result, updatePendingInResult]);

  const claimGold = useCallback(async () => {
    if (!playerRef.current || !result) return;
    const res = await claimLootPart(db, playerRef.current, itemsRef.current, 'gold');
    await refreshRef.current();
    if (res.pending) updatePendingInResult(res.pending);
  }, [db, result, updatePendingInResult]);

  const claimDrop = useCallback(async () => {
    if (!playerRef.current || !result) return;
    const res = await claimLootPart(db, playerRef.current, itemsRef.current, 'drop');
    await refreshRef.current();
    if (res.pending) updatePendingInResult(res.pending);
  }, [db, result, updatePendingInResult]);

  const claimAll = useCallback(async () => {
    if (!playerRef.current || !result) return;
    const { levelsGained } = await claimAllLoot(db, playerRef.current, itemsRef.current);
    await refreshRef.current();
    if (levelsGained > 0) setLevelsGainedFlash(levelsGained);
    const pending = await loadPendingLoot(db);
    if (pending) {
      updatePendingInResult(pending);
    } else {
      updatePendingInResult({
        ...result.pending,
        claimedXp: true,
        claimedGold: true,
        claimedDrop: true,
      });
    }
  }, [db, result, updatePendingInResult]);

  const dismissResult = useCallback(async () => {
    if (!result) {
      setPhase('idle');
      return;
    }
    if (!isPendingFullyClaimed(result.pending)) {
      return;
    }

    setLevelsGainedFlash(0);

    if (result.kind === 'flee') {
      setResult(null);
      setEnemy(null);
      enemyRef.current = null;
      sessionIdRef.current = null;
      setSessionEvents([]);
      setPhase('idle');
      return;
    }

    const cycle = await getFocusCycleCount(db);
    const long = cycle > 0 && cycle % 4 === 0;
    let breakMin: number;
    if (pomodoroType === 'custom') {
      breakMin = long ? customLongBreak : customShortBreak;
    } else {
      const preset = PRESETS[pomodoroType];
      breakMin = long ? preset.longBreakMinutes : preset.shortBreakMinutes;
    }

    setResult(null);
    setSessionEvents([]);
    const totalSeconds = breakMin * 60;
    endsAtRef.current = Date.now() + totalSeconds * 1000;
    setRemainingSeconds(totalSeconds);
    setPhase('break');
    await activateKeepAwakeAsync('break');
    await schedulePhaseEndNotification(
      totalSeconds,
      'Pausa encerrada',
      'Hora de uma nova expedição.',
    );
  }, [result, db, pomodoroType, customLongBreak, customShortBreak]);

  const skipBreak = useCallback(async () => {
    await stopAlarm();
    await stopAmbient();
    await markBreakCompleted(db, false);
    await cancelFocusNotifications();
    deactivateKeepAwake();
    endsAtRef.current = null;
    setAlarmKind(null);
    setPhase('idle');
    setEnemy(null);
    enemyRef.current = null;
    sessionIdRef.current = null;
    setSessionEvents([]);
  }, [db]);

  const hasUnclaimedLoot = Boolean(result && !isPendingFullyClaimed(result.pending));

  const value = useMemo<SessionContextValue>(
    () => ({
      phase,
      alarmKind,
      pomodoroType,
      tag,
      customFocus,
      customShortBreak,
      customLongBreak,
      remainingSeconds,
      remainingLabel: formatMmSs(remainingSeconds),
      enemy,
      result,
      backgroundSeconds,
      sessionEvents,
      preparedSpellId,
      hasUnclaimedLoot,
      levelsGainedFlash,
      alarmSoundEnabled,
      setAlarmSoundEnabled,
      ambientEnabled,
      setAmbientEnabled,
      ambientMuted,
      ambientTrackId,
      ambientTrackTitle: getAmbientTrack(ambientTrackId).title,
      toggleAmbientMute: handleToggleAmbientMute,
      nextAmbientTrack: handleNextAmbientTrack,
      prevAmbientTrack: handlePrevAmbientTrack,
      previewAmbientSample: handlePreviewAmbientSample,
      clearLevelsGainedFlash: () => setLevelsGainedFlash(0),
      setPomodoroType,
      setTag,
      setCustomFocus,
      setCustomShortBreak,
      setCustomLongBreak,
      startFocus,
      skipEncounter,
      cancelFocus,
      dismissAlarm,
      dismissResult,
      skipBreak,
      claimXp,
      claimGold,
      claimDrop,
      claimAll,
      focusMinutesForType,
    }),
    [
      phase,
      alarmKind,
      pomodoroType,
      tag,
      customFocus,
      customShortBreak,
      customLongBreak,
      remainingSeconds,
      enemy,
      result,
      backgroundSeconds,
      sessionEvents,
      preparedSpellId,
      hasUnclaimedLoot,
      levelsGainedFlash,
      alarmSoundEnabled,
      setAlarmSoundEnabled,
      ambientEnabled,
      setAmbientEnabled,
      ambientMuted,
      ambientTrackId,
      handleToggleAmbientMute,
      handleNextAmbientTrack,
      handlePrevAmbientTrack,
      handlePreviewAmbientSample,
      setCustomFocus,
      setCustomShortBreak,
      setCustomLongBreak,
      startFocus,
      skipEncounter,
      cancelFocus,
      dismissAlarm,
      dismissResult,
      skipBreak,
      claimXp,
      claimGold,
      claimDrop,
      claimAll,
      focusMinutesForType,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
