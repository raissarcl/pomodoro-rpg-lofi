/** Theme tokens — docs/content/art-direction.md */
export type ColorTokens = {
  bgDeep: string;
  bgPanel: string;
  bgRaised: string;
  ink: string;
  inkMuted: string;
  accentGold: string;
  accentTeal: string;
  accentCoral: string;
  accentSky: string;
  timerFace: string;
  borderSubtle: string;
  rarity: {
    common: string;
    uncommon: string;
    rare: string;
    epic: string;
  };
};

export const colors: ColorTokens = {
  bgDeep: '#1B2A24',
  bgPanel: '#243830',
  bgRaised: '#2F4A3E',
  ink: '#E8F0EA',
  inkMuted: '#9BB5A6',
  accentGold: '#D4A017',
  accentTeal: '#3CB8A0',
  accentCoral: '#E07050',
  accentSky: '#7EB6D9',
  timerFace: '#F2F7F4',
  borderSubtle: '#355648',
  rarity: {
    common: '#A8B5AE',
    uncommon: '#5CB87A',
    rare: '#4A8FE0',
    epic: '#B07AE0',
  },
};

export const tagColors: Record<string, string> = {
  estudo: colors.accentSky,
  codigo: colors.accentTeal,
  leitura: colors.accentGold,
  trabalho: colors.accentCoral,
  outro: colors.inkMuted,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const typography = {
  timer: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 64,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
  },
  body: {
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 16,
  },
  caption: {
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 13,
  },
} as const;

export const theme = { colors, spacing, typography, tagColors };
