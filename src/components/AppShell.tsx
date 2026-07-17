import { useMemo } from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ContentThemeGate } from './ContentThemeGate';
import { GlobalLootHost } from './GlobalLootHost';
import { GuildModalProvider } from './GuildModal';
import { useDatabase } from '../db/DatabaseProvider';
import { RootTabs } from '../navigation/RootTabs';
import { SessionProvider } from '../session/SessionProvider';
import { ThemeProvider, useAppTheme } from '../theme';

/** Bridges DB theme prefs into ThemeProvider + navigation. */
export function AppShell() {
  const { activeThemeId, setActiveThemeId, contentThemeReady, setContentTheme } = useDatabase();

  return (
    <ThemeProvider
      themeId={activeThemeId}
      onThemeChange={(id) => void setActiveThemeId(id)}
    >
      <GuildModalProvider>
        <SessionProvider>
          {contentThemeReady ? (
            <ThemedNavigation />
          ) : (
            <>
              <StatusBar style="light" />
              <ContentThemeGate onSelect={(id) => void setContentTheme(id)} />
            </>
          )}
        </SessionProvider>
      </GuildModalProvider>
    </ThemeProvider>
  );
}

function ThemedNavigation() {
  const { colors } = useAppTheme();
  const navTheme = useMemo(
    () => ({
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        background: colors.bgDeep,
        card: colors.bgPanel,
        text: colors.ink,
        border: colors.bgRaised,
        primary: colors.accentGold,
      },
    }),
    [colors],
  );

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <RootTabs />
      <GlobalLootHost />
    </NavigationContainer>
  );
}
