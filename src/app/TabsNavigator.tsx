import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useCallback, type ReactNode } from 'react';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { texts } from '@/content/pt-BR';
import { MissionsScreen } from '@/features/missions/screens/MissionsScreen';
import { AchievementsScreen } from '@/features/profile/screens/AchievementsScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { RankingScreen } from '@/features/ranking/screens/RankingScreen';
import type { TabParams } from '@/lib/navigation';
import { TabBar, type GameIconName } from '@/ui';

import { MapRoute } from './MapRoute';
import { useScreenErrorLayout } from './useScreenErrorLayout';

const Tab = createBottomTabNavigator<TabParams>();

const TABS: Record<keyof TabParams, { label: string; icon: GameIconName; center?: boolean }> = {
  Missions: { label: texts.tabs.missions, icon: 'missions' },
  Ranking: { label: texts.tabs.ranking, icon: 'ranking' },
  Map: { label: texts.tabs.map, icon: 'chest', center: true },
  Achievements: { label: texts.tabs.achievements, icon: 'achievements' },
  Profile: { label: texts.tabs.profile, icon: 'profile' },
};

const isTab = (name: string): name is keyof TabParams => name in TABS;

function GameTabBar({ state, navigation }: BottomTabBarProps) {
  const items = state.routes.flatMap((route, index) => {
    const { name, key } = route;
    if (!isTab(name)) return [];
    const active = state.index === index;
    return [
      {
        key,
        ...TABS[name],
        active,
        onPress: () => {
          const event = navigation.emit({ type: 'tabPress', target: key, canPreventDefault: true });
          if (!active && !event.defaultPrevented) navigation.navigate(name);
        },
      },
    ];
  });
  return <TabBar items={items} />;
}

/** A barra já cobre a área segura de baixo: a tela da aba não soma de novo. */
function AboveTabBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
      {children}
    </SafeAreaInsetsContext.Provider>
  );
}

/** Missões, Ranking, Mapa, Conquistas e Perfil, como no protótipo. Abre no Mapa. */
export function TabsNavigator() {
  const errorLayout = useScreenErrorLayout();
  const screenLayout = useCallback(
    (args: { route: { name: string }; children: ReactNode }) => (
      <AboveTabBar>{errorLayout(args)}</AboveTabBar>
    ),
    [errorLayout],
  );
  return (
    <Tab.Navigator
      initialRouteName="Map"
      backBehavior="initialRoute"
      tabBar={(props) => <GameTabBar {...props} />}
      screenOptions={{ headerShown: false }}
      screenLayout={screenLayout}
    >
      <Tab.Screen name="Missions" component={MissionsScreen} />
      <Tab.Screen name="Ranking" component={RankingScreen} />
      <Tab.Screen name="Map" component={MapRoute} />
      <Tab.Screen name="Achievements" component={AchievementsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
