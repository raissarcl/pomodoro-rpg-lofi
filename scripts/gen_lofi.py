#!/usr/bin/env python3
"""Generate clean, distinct CC0 ambient loops for Guilda do Foco (v2).

No continuous white/pink noise. Three clearly different moods.
Mono 44.1 kHz 16-bit WAV with loop crossfade.
"""

from __future__ import annotations

import math
import struct
import wave
from pathlib import Path

SR = 44100
PEAK_TARGET = 10 ** (-6.0 / 20.0)  # -6 dBFS


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def soft_clip(x: float) -> float:
    return math.tanh(x)


def write_wav(path: Path, samples: list[float]) -> None:
    # One-pole lowpass (anti-harsh), then normalize
    lp = 0.0
    alpha = 0.18
    filtered: list[float] = []
    for s in samples:
        lp += alpha * (s - lp)
        filtered.append(lp)

    peak = max(abs(s) for s in filtered) or 1.0
    gain = PEAK_TARGET / peak
    frames = bytearray()
    for s in filtered:
        v = max(-1.0, min(1.0, s * gain))
        frames.extend(struct.pack("<h", int(round(v * 32767))))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))


def crossfade_loop(samples: list[float], fade_s: float = 1.5) -> list[float]:
    n = len(samples)
    fade = min(int(fade_s * SR), n // 5)
    if fade < 16:
        return samples
    out = list(samples)
    for i in range(fade):
        t = i / fade
        a = math.cos(t * math.pi / 2)  # tail weight at start
        b = math.sin(t * math.pi / 2)  # head weight
        out[i] = samples[i] * b + samples[n - fade + i] * a
    return out[: n - fade]


def env_adsr(t: float, dur: float, a: float, d: float, s: float, r: float) -> float:
    if t < 0 or t > dur:
        return 0.0
    if t < a:
        return t / max(a, 1e-6)
    if t < a + d:
        return 1.0 - (1.0 - s) * ((t - a) / max(d, 1e-6))
    if t < dur - r:
        return s
    return s * max(0.0, (dur - t) / max(r, 1e-6))


def sine(t: float, hz: float, phase: float = 0.0) -> float:
    return math.sin(2 * math.pi * hz * t + phase)


def piano_partial(t: float, hz: float, amp: float, phase: float = 0.0) -> float:
    """Soft piano-ish: fundamental + soft 2nd, exponential decay feel via amp caller."""
    return amp * (
        sine(t, hz, phase)
        + 0.28 * sine(t, hz * 2.003, phase * 1.1)
        + 0.08 * sine(t, hz * 3.01, phase * 0.7)
    ) / 1.36


def warm_pad(t: float, hz: float, amp: float, phase: float = 0.0) -> float:
    """Warmer pad with more body harmonics."""
    det = 1.0 + 0.0025 * math.sin(0.37 * t + phase)
    f = hz * det
    return amp * (
        sine(t, f, phase)
        + 0.45 * sine(t, f * 2, phase + 0.4)
        + 0.22 * sine(t, f * 3, phase + 0.9)
        + 0.08 * sine(t, f * 4.02, phase + 1.2)
    ) / 1.75


def dark_pad(t: float, hz: float, amp: float, phase: float = 0.0) -> float:
    """Darker, fewer highs."""
    return amp * (
        sine(t, hz, phase)
        + 0.2 * sine(t, hz * 2.0, phase + 0.3)
        + 0.05 * sine(t, hz * 0.5, phase)
    ) / 1.25


def bass_pulse(t: float, hz: float, amp: float, beat: float) -> float:
    """Soft sidechain-ish pulse on the beat."""
    phase_in_beat = (t % beat) / beat
    pulse = 0.55 + 0.45 * math.cos(phase_in_beat * math.pi * 2)
    return amp * pulse * sine(t, hz)


def kick_soft(t: float) -> float:
    if t < 0 or t > 0.16:
        return 0.0
    e = math.exp(-t * 32)
    f = 78 * math.exp(-t * 22)
    return 0.28 * e * math.sin(2 * math.pi * f * t)


def raindrop(t: float, hz: float) -> float:
    """Short sinusoidal 'plip' — not noise."""
    if t < 0 or t > 0.09:
        return 0.0
    e = math.exp(-t * 55)
    return 0.14 * e * math.sin(2 * math.pi * hz * t)


# Deterministic pseudo-random in [0,1)
def fract(x: float) -> float:
    return x - math.floor(x)


def hash01(n: int, seed: float) -> float:
    return fract(math.sin(n * 12.9898 + seed * 78.233) * 43758.5453)


# ---------------------------------------------------------------------------
# Track A — rainy_desk: slow piano arpeggio + low pad + sine raindrops
# ---------------------------------------------------------------------------
def synth_rainy_desk(duration_s: float) -> list[float]:
    n = int(duration_s * SR)
    out = [0.0] * n
    # Cmaj7 - Am7 - Fmaj7 - Gsus
    chords = [
        [48, 52, 55, 59],
        [45, 48, 52, 55],
        [41, 45, 48, 52],
        [43, 48, 50, 55],
    ]
    bar = duration_s / len(chords)
    # Arpeggio pattern (relative chord indices), slow
    arp_steps = [0, 2, 3, 2, 1, 3, 2, 0]
    step_dur = bar / len(arp_steps)

    # Precompute drop times (deterministic)
    drops: list[tuple[float, float]] = []
    t_cursor = 0.15
    di = 0
    while t_cursor < duration_s - 0.2:
        gap = 0.35 + 0.55 * hash01(di, 1.7)
        hz = midi_hz(72 + int(hash01(di, 2.3) * 18))
        drops.append((t_cursor, hz))
        t_cursor += gap
        di += 1

    for i in range(n):
        t = i / SR
        ci = min(len(chords) - 1, int(t / bar))
        chord = chords[ci]
        local = t - ci * bar
        e_bar = env_adsr(local, bar, 0.5, 0.4, 0.85, 0.7)

        # Low pad (roots + fifth)
        pad = (
            dark_pad(t, midi_hz(chord[0]), 0.16, 0.1)
            + dark_pad(t, midi_hz(chord[2]), 0.1, 0.4)
        ) * e_bar

        # Slow piano arpeggio
        si = min(len(arp_steps) - 1, int(local / step_dur))
        note = chord[arp_steps[si]]
        local_step = local - si * step_dur
        e_note = env_adsr(local_step, step_dur, 0.02, 0.08, 0.35, 0.35)
        arp = piano_partial(t, midi_hz(note + 12), 0.22 * e_note, phase=si * 0.2)

        s = pad + arp

        # Sparse sine raindrops
        for dt, hz in drops:
            if abs(t - dt) < 0.1:
                s += raindrop(t - dt, hz)

        out[i] = soft_clip(s)

    return crossfade_loop(out)


# ---------------------------------------------------------------------------
# Track B — ember_loop: warm chords, slower BPM, soft kick + bass pulse
# ---------------------------------------------------------------------------
def synth_ember_loop(duration_s: float) -> list[float]:
    n = int(duration_s * SR)
    out = [0.0] * n
    # Dm9 - Bbmaj7 - Gm7 - F
    chords = [
        [50, 53, 57, 60, 64],
        [46, 50, 53, 57],
        [43, 46, 50, 53],
        [41, 45, 48, 53],
    ]
    bar = duration_s / len(chords)
    bpm = 64.0
    beat = 60.0 / bpm

    for i in range(n):
        t = i / SR
        ci = min(len(chords) - 1, int(t / bar))
        chord = chords[ci]
        local = t - ci * bar
        e_bar = env_adsr(local, bar, 0.6, 0.5, 0.8, 0.9)

        pad = 0.0
        for k, midi in enumerate(chord):
            pad += warm_pad(t, midi_hz(midi), 0.14 / (1 + 0.12 * k), phase=k * 0.55)
        pad *= e_bar

        root = midi_hz(chord[0] - 12)
        bass = bass_pulse(t, root, 0.18, beat) * e_bar

        # Soft kick on 1 and 3
        beat_pos = t % (beat * 4)
        kick = kick_soft(beat_pos) + kick_soft(beat_pos - beat * 2)

        # Subtle high bell every other bar
        bell = 0.0
        if ci % 2 == 0 and 0.2 < local < 1.1:
            pt = local - 0.2
            bell = 0.07 * math.exp(-pt * 3.2) * sine(t, midi_hz(chord[-1] + 12))

        out[i] = soft_clip(pad + bass + kick + bell)

    return crossfade_loop(out)


# ---------------------------------------------------------------------------
# Track C — midnight_pages: dark pad + pentatonic melody, no drums
# ---------------------------------------------------------------------------
def synth_midnight_pages(duration_s: float) -> list[float]:
    n = int(duration_s * SR)
    out = [0.0] * n
    # Em - Cmaj7 - G - D
    chords = [
        [40, 43, 47, 52],
        [36, 40, 43, 47],
        [43, 47, 50, 55],
        [38, 42, 45, 50],
    ]
    # E minor pentatonic melody (MIDI)
    melody = [64, 67, 71, 67, 69, 64, 62, 67, 71, 74, 71, 69, 67, 64, 62, 59]
    bar = duration_s / len(chords)
    note_dur = duration_s / len(melody)

    for i in range(n):
        t = i / SR
        ci = min(len(chords) - 1, int(t / bar))
        chord = chords[ci]
        local = t - ci * bar
        e_bar = env_adsr(local, bar, 0.8, 0.6, 0.75, 1.0)

        pad = 0.0
        for k, midi in enumerate(chord):
            pad += dark_pad(t, midi_hz(midi), 0.15 / (1 + 0.1 * k), phase=k * 0.4)
        # Sub drone
        pad += dark_pad(t, midi_hz(chord[0] - 12), 0.12, 0.05)
        pad *= e_bar

        mi = min(len(melody) - 1, int(t / note_dur))
        mlocal = t - mi * note_dur
        e_m = env_adsr(mlocal, note_dur, 0.05, 0.15, 0.4, 0.45)
        lead = piano_partial(t, midi_hz(melody[mi]), 0.2 * e_m, phase=0.8)

        # Occasional octave echo, quieter
        echo = 0.0
        if mi > 0 and mlocal < note_dur * 0.5:
            echo = piano_partial(
                t, midi_hz(melody[mi - 1]), 0.06 * e_m * 0.5, phase=1.2
            )

        out[i] = soft_clip(pad + lead + echo)

    return crossfade_loop(out)


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    out_dir = root / "assets" / "sounds" / "lofi"
    out_dir.mkdir(parents=True, exist_ok=True)

    tracks = [
        ("rainy_desk.wav", synth_rainy_desk, 36.0),
        ("ember_loop.wav", synth_ember_loop, 38.0),
        ("midnight_pages.wav", synth_midnight_pages, 40.0),
    ]
    for name, fn, dur in tracks:
        path = out_dir / name
        print(f"Generating {name} ({dur}s)...")
        samples = fn(dur)
        write_wav(path, samples)
        print(f"  -> {path.name} ({path.stat().st_size} bytes, {len(samples)/SR:.1f}s loop)")


if __name__ == "__main__":
    main()
