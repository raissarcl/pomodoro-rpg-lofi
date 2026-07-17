import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';
import {
  DEFAULT_AMBIENT_TRACK,
  getAmbientTrack,
  nextAmbientTrackId,
  prevAmbientTrackId,
  type AmbientTrackId,
} from '../content/ambientTracks';

const AMBIENT_VOLUME = 0.5;
const LOAD_TIMEOUT_MS = 2000;
const LOAD_POLL_MS = 40;

let player: AudioPlayer | null = null;
let playing = false;
let muted = false;
let enabled = true;
let trackId: AmbientTrackId = DEFAULT_AMBIENT_TRACK;
let startGeneration = 0;

export function setAmbientEnabled(value: boolean): void {
  enabled = value;
  if (!value) {
    void stopAmbient();
  }
}

export function getAmbientEnabled(): boolean {
  return enabled;
}

export function setAmbientMuted(value: boolean): void {
  muted = value;
  if (player) {
    try {
      player.volume = muted ? 0 : AMBIENT_VOLUME;
    } catch {
      // ignore
    }
  }
}

export function getAmbientMuted(): boolean {
  return muted;
}

export function getAmbientTrackId(): AmbientTrackId {
  return trackId;
}

export function setAmbientTrackId(id: AmbientTrackId): void {
  trackId = id;
}

export function isAmbientPlaying(): boolean {
  return playing;
}

async function configureMode(): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
  } catch {
    // ignore
  }
}

function releasePlayer(): void {
  if (!player) return;
  try {
    player.pause();
    player.release();
  } catch {
    // ignore
  }
  player = null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Wait until player reports loaded, or timeout (local assets usually ready fast). */
async function waitUntilLoaded(p: AudioPlayer, gen: number): Promise<boolean> {
  const deadline = Date.now() + LOAD_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (gen !== startGeneration) return false;
    try {
      if (p.isLoaded) return true;
    } catch {
      return false;
    }
    await sleep(LOAD_POLL_MS);
  }
  try {
    return p.isLoaded;
  } catch {
    return false;
  }
}

export async function startAmbient(): Promise<void> {
  if (!enabled) return;

  const gen = ++startGeneration;
  await configureMode();
  if (gen !== startGeneration) return;

  try {
    releasePlayer();
    if (gen !== startGeneration) return;

    const track = getAmbientTrack(trackId);
    // Local require() assets: resolve sync. downloadFirst creates null source + async replace → silent play.
    const next = createAudioPlayer(track.source);
    if (gen !== startGeneration) {
      try {
        next.release();
      } catch {
        // ignore
      }
      return;
    }
    next.loop = true;
    next.volume = muted ? 0 : AMBIENT_VOLUME;

    const loaded = await waitUntilLoaded(next, gen);
    if (gen !== startGeneration) {
      try {
        next.release();
      } catch {
        // ignore
      }
      return;
    }

    next.play();
    player = next;
    playing = true;
    if (!loaded) {
      console.warn('[ambient] play without confirmed isLoaded');
    }
  } catch (e) {
    console.warn('[ambient] start failed', e);
    if (gen === startGeneration) {
      playing = false;
      player = null;
    }
  }
}

export async function stopAmbient(): Promise<void> {
  startGeneration += 1;
  playing = false;
  releasePlayer();
}

/** Restart if ambient is enabled (used after track change / AppState resume). */
export async function restartAmbientIfEnabled(): Promise<void> {
  if (!enabled) return;
  await startAmbient();
}

/** Preview a short sample from Settings (forces enable for the sample duration). */
export async function previewAmbientSample(ms = 3000): Promise<void> {
  const wasEnabled = enabled;
  const wasPlaying = playing;
  enabled = true;
  try {
    await startAmbient();
    await sleep(ms);
  } finally {
    enabled = wasEnabled;
    if (wasPlaying && wasEnabled) {
      await startAmbient();
    } else if (!wasPlaying) {
      await stopAmbient();
    } else {
      await stopAmbient();
    }
  }
}

export async function nextAmbientTrack(): Promise<AmbientTrackId> {
  trackId = nextAmbientTrackId(trackId);
  await restartAmbientIfEnabled();
  return trackId;
}

export async function prevAmbientTrack(): Promise<AmbientTrackId> {
  trackId = prevAmbientTrackId(trackId);
  await restartAmbientIfEnabled();
  return trackId;
}

export async function toggleAmbientMute(): Promise<boolean> {
  setAmbientMuted(!muted);
  return muted;
}
