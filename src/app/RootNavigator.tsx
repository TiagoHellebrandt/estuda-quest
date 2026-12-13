import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { BlockScreen } from '@/features/block/screens/BlockScreen';
import { MapScreen } from '@/features/block/screens/MapScreen';
import { ResultScreen } from '@/features/block/screens/ResultScreen';
import { HintPanel } from '@/features/hint/components/HintPanel';
import { useMe } from '@/features/hint/hooks/useMe';
import { PlanScreen } from '@/features/hint/screens/PlanScreen';
<<<<<<< HEAD
import { DayMap } from '@/features/map/components/DayMap';
import { MissionsScreen } from '@/features/missions/screens/MissionsScreen';
import { AchievementCelebration } from '@/features/profile/components/AchievementCelebration';
import { LevelUpCelebration } from '@/features/profile/components/LevelUpCelebration';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { RankingScreen } from '@/features/ranking/screens/RankingScreen';
=======
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { ScreenState } from '@/ui';

import { GamificationUnavailableScreen } from './GamificationUnavailableScreen';
import { useStackScreenOptions } from './stackOptions';
import { useGamificationFlag } from './useGamificationFlag';

const Stack = createNativeStackNavigator<RootStackParams>();

/** A questão com a dica encaixada: o bloco e a dica são features separadas e só se juntam aqui. */
export function BlockRoute(props: NativeStackScreenProps<RootStackParams, 'Block'>) {
  useMe(); // a cota já vem com o bloco: o botão da dica não aparece para depois sumir
  return (
    <BlockScreen
      {...props}
      renderHint={(request) => (
        <HintPanel request={request} onOpenPlan={() => props.navigation.navigate('Plan')} />
      )}
    />
  );
}

/** O mapa do dia com toque para andar (F09): o progresso vem da feature block, o desenho da map. */
export function MapRoute(props: NativeStackScreenProps<RootStackParams, 'Map'>) {
  return (
    <MapScreen
      {...props}
      renderMap={({ blocksCompleted, avatar, onOpenChest }) => (
        <DayMap blocksCompleted={blocksCompleted} avatar={avatar} onOpenChest={onOpenChest} />
      )}
    />
  );
}

/**
 * Um navegador só, com telas que dependem da sessão (fluxo de autenticação do React Navigation).
 * A primeira tela do grupo é a que abre: depois de a sessão expirar, Entrar vem antes.
 */
export function RootNavigator() {
  const { session } = useServices();
  const status = useStore(session, (s) => s.status);
  const expired = useStore(session, (s) => s.signOutReason === 'expired');
  const flag = useGamificationFlag(status === 'signedIn');
  const screenOptions = useStackScreenOptions();

  if (status === 'unknown' || (status === 'signedIn' && flag === 'loading')) {
    return (
      <ScreenState status="loading" loadingLabel={texts.loading}>
        {null}
      </ScreenState>
    );
  }

  const welcome = <Stack.Screen key="Welcome" name="Welcome" component={WelcomeScreen} />;
  const login = <Stack.Screen key="Login" name="Login" component={LoginScreen} />;

  const gameOn = status === 'signedIn' && flag === 'on';
  return (
    <>
      <Stack.Navigator screenOptions={screenOptions}>
        {status === 'signedIn' ? (
          flag === 'on' ? (
            <>
              <Stack.Screen name="Map" component={MapRoute} />
              <Stack.Screen
                name="Block"
                component={BlockRoute}
                options={{ presentation: 'fullScreenModal' }}
              />
              <Stack.Screen
                name="Result"
                component={ResultScreen}
                options={{ presentation: 'fullScreenModal' }}
              />
              <Stack.Screen
                name="Plan"
                component={PlanScreen}
                options={{ presentation: 'modal' }}
              />
              <Stack.Screen name="Profile" component={ProfileScreen} />
              <Stack.Screen name="Ranking" component={RankingScreen} />
              <Stack.Screen name="Missions" component={MissionsScreen} />
            </>
          ) : (
            // Porta da feature flag: desligada, o módulo inteiro some (R07, S23).
            <Stack.Screen
              name="GamificationUnavailable"
              component={GamificationUnavailableScreen}
            />
<<<<<<< HEAD
          )
        ) : expired ? (
          [login, welcome]
=======
            <Stack.Screen
              name="Result"
              component={ResultScreen}
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="Plan" component={PlanScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
        ) : (
          [welcome, login]
        )}
      </Stack.Navigator>
      {/* S11 e S13: conquista e nível novo por cima de qualquer tela, só com a gamificação ligada. */}
      {gameOn ? <AchievementCelebration /> : null}
      {gameOn ? <LevelUpCelebration /> : null}
    </>
  );
}
