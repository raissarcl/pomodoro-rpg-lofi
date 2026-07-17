import { useMemo } from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GuildIcon, type GuildIconName } from '../components/icons/GuildIcon';
import { useSession } from '../session/SessionProvider';
import { useThemeColors } from '../theme';
import { BestiaryScreen } from '../screens/BestiaryScreen';
import { CharacterScreen } from '../screens/CharacterScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ShopScreen } from '../screens/ShopScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { TimerScreen } from '../screens/TimerScreen';

export type RootTabParamList = {
  Timer: undefined;
  Character: undefined;
  Shop: undefined;
  Bestiary: undefined;
  Stats: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function TabBarIcon({
  name,
  focused,
  badge,
}: {
  name: GuildIconName;
  focused: boolean;
  badge?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View>
      <GuildIcon name={name} size={22} focused={focused} color={focused ? colors.accentGold : colors.inkMuted} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: -2,
            right: -6,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.accentCoral,
          }}
        />
      ) : null}
    </View>
  );
}

export function RootTabs() {
  const { hasUnclaimedLoot, phase } = useSession();
  const colors = useThemeColors();
  const focusBadge = hasUnclaimedLoot || phase === 'focus' || phase === 'result' || phase === 'alarm';

  const screenOptions = useMemo(
    () => ({
      headerShown: false as const,
      tabBarStyle: {
        backgroundColor: colors.bgPanel,
        borderTopColor: colors.bgRaised,
      },
      tabBarActiveTintColor: colors.accentGold,
      tabBarInactiveTintColor: colors.inkMuted,
      tabBarLabelStyle: { fontSize: 11 },
    }),
    [colors],
  );

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen
        name="Timer"
        component={TimerScreen}
        options={{
          title: 'Foco',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon name="timer" focused={focused} badge={focusBadge && !focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Character"
        component={CharacterScreen}
        options={{
          title: 'Herói',
          tabBarIcon: ({ focused }) => <TabBarIcon name="hero" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopScreen}
        options={{
          title: 'Loja',
          tabBarIcon: ({ focused }) => <TabBarIcon name="shop" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Bestiary"
        component={BestiaryScreen}
        options={{
          title: 'Bestas',
          tabBarIcon: ({ focused }) => <TabBarIcon name="bestiary" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: 'Stats',
          tabBarIcon: ({ focused }) => <TabBarIcon name="stats" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ focused }) => <TabBarIcon name="settings" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}
