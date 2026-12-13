import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useCallback, type ComponentProps } from 'react';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { RecoverPasswordScreen } from '@/features/auth/screens/RecoverPasswordScreen';
import { SignUpScreen } from '@/features/auth/screens/SignUpScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { BlockScreen } from '@/features/block/screens/BlockScreen';
import { MapScreen } from '@/features/block/screens/MapScreen';
import { ResultScreen } from '@/features/block/screens/ResultScreen';
import { HintPanel } from '@/features/hint/components/HintPanel';
import { PlanScreen } from '@/features/hint/screens/PlanScreen';
import { ChestReveal } from '@/features/map/components/ChestReveal';
import { DayMap } from '@/features/map/components/DayMap';
import { MissionsScreen } from '@/features/missions/screens/MissionsScreen';
import { AchievementCelebration } from '@/features/profile/components/AchievementCelebration';
import { LevelUpCelebration } from '@/features/profile/components/LevelUpCelebration';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { RankingScreen } from '@/features/ranking/screens/RankingScreen';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';
import { ErrorBoundary, ScreenState } from '@/ui';

import { CreateAvatarRoute } from './CreateAvatarRoute';
import { FaultsRoute } from './FaultsRoute';
import { GamificationUnavailableScreen } from './GamificationUnavailableScreen';
import { NotificationsRoute, SettingsRoute } from './SettingsRoutes';
import { FollowsRoute, PublicProfileRoute, SearchRoute } from './SocialRoutes';
import { useStackScreenOptions } from './stackOptions';
import { useGamificationFlag } from './useGamificationFlag';

const Stack = createNativeStackNavigator<RootStackParams>();

/**
 * A questão com a dica e a abertura do baú encaixadas: bloco, dica e mapa são features separadas e
 * só se juntam aqui.
 */
export function BlockRoute(props: NativeStackScreenProps<RootStackParams, 'Block'>) {
  useMe(); // a cota já vem com o bloco: o botão da dica não aparece para depois sumir
  return (
    <BlockScreen
      {...props}
      renderHint={(request) => (
        <HintPanel request={request} onOpenPlan={() => props.navigation.navigate('Plan')} />
      )}
      renderOpening={({ blockIndex, onDone }) => (
        <ChestReveal blockIndex={blockIndex} onDone={onDone} />
      )}
    />
  );
}

/** O mapa do dia com toque para andar (F09): o progresso vem da feature block, o desenho da map. */
export function MapRoute(props: NativeStackScreenProps<RootStackParams, 'Map'>) {
  return (
    <MapScreen
      {...props}
      // O DayMap passa o índice do baú tocado, mas só o baú seguinte ao último feito fica
      // liberado: o openNext do MapScreen não precisa dele e o descarta de propósito.
      renderMap={({ blocksCompleted, avatar, onOpenChest }) => (
        <DayMap blocksCompleted={blocksCompleted} avatar={avatar} onOpenChest={onOpenChest} />
      )}
    />
  );
}

/**
 * S03 é só tela: o contrato não tem rota de cadastro. O envio volta ao Entrar avisando que a conta
 * não foi criada, para o aluno não achar que já pode entrar com ela.
 */
export function SignUpRoute({ navigation }: NativeStackScreenProps<RootStackParams, 'SignUp'>) {
  return (
    <SignUpScreen
      onSubmit={() => navigation.popTo('Login', { signUpUnavailable: true })}
      onGoToLogin={() => navigation.popTo('Login')}
    />
  );
}

/** S04 é só tela: nenhum e-mail sai do aparelho, e a confirmação é a da própria tela. */
export function RecoverPasswordRoute({
  navigation,
}: NativeStackScreenProps<RootStackParams, 'RecoverPassword'>) {
  return (
    <RecoverPasswordScreen onSubmit={() => undefined} onBack={() => navigation.popTo('Login')} />
  );
}

// O tipo vem da própria prop do navegador (ScreenLayoutArgs do React Navigation), sem redeclarar.
type ScreenLayout = NonNullable<ComponentProps<typeof Stack.Navigator>['screenLayout']>;

/**
 * Um Error Boundary por rota (R13): vale para toda tela da pilha, inclusive as novas. O erro fica
 * preso na tela que quebrou e vai para o reporter com o nome da rota.
 */
function useScreenErrorLayout() {
  const { reporter } = useServices();
  return useCallback<ScreenLayout>(
    ({ route, children }) => (
      <ErrorBoundary
        name={route.name}
        title={texts.screenError.title}
        retryLabel={texts.screenError.retry}
        onError={reporter.report}
      >
        {children}
      </ErrorBoundary>
    ),
    [reporter],
  );
}

/**
 * Um navegador só, com telas que dependem da sessão (fluxo de autenticação do React Navigation).
 * A primeira tela do grupo é a que abre: depois de a sessão expirar, Entrar vem antes.
 */
export function RootNavigator() {
  const { session, avatarSetup, avatarOnFirstLogin } = useServices();
  const status = useStore(session, (s) => s.status);
  // Só o login digitado traz o aluno; ao reabrir o app (restore), a sessão vem sem ele.
  const loggedUserId = useStore(session, (s) => s.user?.id ?? null);
  const firstLogin = useStore(
    avatarSetup,
    (s) =>
      avatarOnFirstLogin &&
      s.hydrated &&
      loggedUserId !== null &&
      !s.doneUserIds.includes(loggedUserId),
  );
  const expired = useStore(session, (s) => s.signOutReason === 'expired');
  const flag = useGamificationFlag(status === 'signedIn');
  const screenOptions = useStackScreenOptions();
  const screenLayout = useScreenErrorLayout();

  if (status === 'unknown' || (status === 'signedIn' && flag === 'loading')) {
    return (
      <ScreenState status="loading" loadingLabel={texts.loading}>
        {null}
      </ScreenState>
    );
  }

  const welcome = <Stack.Screen key="Welcome" name="Welcome" component={WelcomeScreen} />;
  const login = <Stack.Screen key="Login" name="Login" component={LoginScreen} />;
  const account = [
    <Stack.Screen key="SignUp" name="SignUp" component={SignUpRoute} />,
    <Stack.Screen key="RecoverPassword" name="RecoverPassword" component={RecoverPasswordRoute} />,
  ];

  const gameOn = status === 'signedIn' && flag === 'on';
  return (
    <>
      <Stack.Navigator screenOptions={screenOptions} screenLayout={screenLayout}>
        {status === 'signedIn' ? (
          flag === 'on' ? (
            firstLogin ? (
              // S05: no primeiro login, só o Criar avatar; salvo, o grupo troca e abre o mapa.
              <Stack.Screen name="CreateAvatar" component={CreateAvatarRoute} />
            ) : (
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
                <Stack.Screen name="Search" component={SearchRoute} />
                <Stack.Screen name="PublicProfile" component={PublicProfileRoute} />
                <Stack.Screen name="Follows" component={FollowsRoute} />
                <Stack.Screen
                  name="Settings"
                  component={SettingsRoute}
                  options={{ presentation: 'modal' }}
                />
                <Stack.Screen
                  name="Notifications"
                  component={NotificationsRoute}
                  options={{ presentation: 'modal' }}
                />
              </>
            )
          ) : (
            // Porta da feature flag: desligada, o módulo inteiro some (R07, S23).
            <Stack.Screen
              name="GamificationUnavailable"
              component={GamificationUnavailableScreen}
            />
          )
        ) : expired ? (
          [login, welcome, ...account]
        ) : (
          [welcome, login, ...account]
        )}
        {/* S24: o painel de falhas abre por cima de qualquer grupo, pelo toque longo do logo. */}
        <Stack.Screen name="Faults" component={FaultsRoute} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
      {/* S11 e S13: conquista e nível novo por cima de qualquer tela, só com a gamificação ligada. */}
      {gameOn ? <AchievementCelebration /> : null}
      {gameOn ? <LevelUpCelebration /> : null}
    </>
  );
}
