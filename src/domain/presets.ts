import type { PomodoroType } from '../db/types';
import { RITUAL_PRESET } from '../content/unlocks';

export type PresetConfig = {
  type: PomodoroType;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  typeMod: number;
};

export const PRESETS: Record<Exclude<PomodoroType, 'custom'>, PresetConfig> = {
  classic: {
    type: 'classic',
    label: 'Clássico',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    typeMod: 1.0,
  },
  deep: {
    type: 'deep',
    label: 'Deep Work',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 30,
    typeMod: 1.25,
  },
  sprint: {
    type: 'sprint',
    label: 'Sprint',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    typeMod: 0.85,
  },
  ritual: {
    type: RITUAL_PRESET.type,
    label: RITUAL_PRESET.label,
    focusMinutes: RITUAL_PRESET.focusMinutes,
    shortBreakMinutes: RITUAL_PRESET.shortBreakMinutes,
    longBreakMinutes: RITUAL_PRESET.longBreakMinutes,
    typeMod: RITUAL_PRESET.typeMod,
  },
};

export const CUSTOM_DEFAULTS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  typeMod: 1.0,
} as const;

export const WORK_TAGS = ['estudo', 'codigo', 'leitura', 'trabalho', 'outro'] as const;

export function typeModFor(type: PomodoroType): number {
  if (type === 'custom') return CUSTOM_DEFAULTS.typeMod;
  return PRESETS[type].typeMod;
}

export function clampCustomFocus(minutes: number): number {
  return Math.min(90, Math.max(5, Math.round(minutes)));
}

export function clampCustomBreak(minutes: number): number {
  return Math.min(60, Math.max(1, Math.round(minutes)));
}
