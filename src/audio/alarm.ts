import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';
import { Platform, Vibration } from 'react-native';
import { stopAmbient } from './ambient';

const ALARM_SOUND = require('../../assets/sounds/alarm.wav');

const VIBE_PATTERN = [0, 500, 250, 500, 250, 800];

let player: AudioPlayer | null = null;
let running = false;
let soundEnabled = true;

export function setAlarmSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!player) return;
  try {
    player.volume = enabled ? 1 : 0;
  } catch {
    // ignore
  }
}

export function getAlarmSoundEnabled(): boolean {
  return soundEnabled;
}

export async function startAlarm(): Promise<void> {
  if (running) return;
  running = true;
  await stopAmbient();

  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
  } catch {
    // ignore mode failures
  }

  if (Platform.OS === 'android') {
    Vibration.vibrate(VIBE_PATTERN, true);
  } else {
    Vibration.vibrate(VIBE_PATTERN);
  }

  if (!soundEnabled) return;

  try {
    if (player) {
      player.release();
      player = null;
    }
    const next = createAudioPlayer(ALARM_SOUND);
    next.loop = true;
    next.volume = 1;
    next.play();
    player = next;
  } catch {
    // Vibration still runs if audio fails
  }
}

/** Force restart (e.g. app returned to foreground while still in alarm phase). */
export async function restartAlarm(): Promise<void> {
  await stopAlarm();
  await startAlarm();
}

export async function stopAlarm(): Promise<void> {
  running = false;
  Vibration.cancel();
  if (player) {
    try {
      player.pause();
      player.release();
    } catch {
      // ignore
    }
    player = null;
  }
}

export function isAlarmRunning(): boolean {
  return running;
}
