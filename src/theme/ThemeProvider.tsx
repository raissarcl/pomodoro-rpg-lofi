import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';
import {
  THEME_PALETTES,
  type ThemeId,
  themeIdFromUnlock,
} from '../content/unlocks';
import type { ColorTokens } from './tokens';
import { colors as defaultColors, spacing, typography, tagColors } from './tokens';

type ThemeContextValue = {
  themeId: ThemeId;
  colors: ColorTokens;
  setThemeId: (id: ThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'default',
  colors: defaultColors,
  setThemeId: () => undefined,
});

export function ThemeProvider({
  themeId,
  onThemeChange,
  children,
}: {
  themeId: ThemeId;
  onThemeChange?: (id: ThemeId) => void;
  children: ReactNode;
}) {
  const setThemeId = useCallback(
    (id: ThemeId) => {
      onThemeChange?.(id);
    },
    [onThemeChange],
  );

  const value = useMemo(
    () => ({
      themeId,
      colors: THEME_PALETTES[themeId] ?? defaultColors,
      setThemeId,
    }),
    [themeId, setThemeId],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeColors(): ColorTokens {
  return useContext(ThemeContext).colors;
}

export function useAppTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export { themeIdFromUnlock };
export { colors, spacing, typography, theme, tagColors } from './tokens';
