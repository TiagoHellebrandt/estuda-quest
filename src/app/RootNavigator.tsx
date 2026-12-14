import { useNavigation, type NavigationProp } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import { LoginScreen, type DemoAccount } from '@/features/auth/screens/LoginScreen';
import { RecoverPasswordScreen } from '@/features/auth/screens/RecoverPasswordScreen';
import { SignUpScreen } from '@/features/auth/screens/SignUpScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { BlockScreen } from '@/features/block/screens/BlockScreen';
import { ResultScreen } from '@/features/block/screens/ResultScreen';
import { HintPanel } from '@/features/hint/components/HintPanel';
import { PlanScreen } from '@/features/hint/screens/PlanScreen';
import { ChestReveal } from '@/features/map/components/ChestReveal';
import { AchievementCelebration } from '@/features/profile/components/AchievementCelebration';
import { LevelUpCelebration } from '@/features/profile/components/LevelUpCelebration';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';
import { ScreenState } from '@/ui';

import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_WRONG_PASSWORD } from '../../mock/core/db';
import { CreateAvatarRoute } from './CreateAvatarRoute';
import { FaultsRoute } from './FaultsRoute';
import { GamificationUnavailableScreen } from './GamificationUnavailableScreen';
import { NotificationsRoute, SettingsRoute } from './SettingsRoutes';
import { FollowsRoute, PublicProfileRoute, SearchRoute } from './SocialRoutes';
import { useStackScreenOptions } from './stackOptions';
import { TabsNavigator } from './TabsNavigator';
import { useGamificationFlag } from './useGamificationFlag';
import { useScreenErrorLayout } from './useScreenErrorLayout';

const Stack = createNativeStackNavigator<RootStackParams>();

/**
 * A questão com a dica e a abertura do baú encaixadas: bloco, dica e mapa são features separadas e
 * só se juntam aqui.
 */
export function BlockRoute(props: NativeStackScreenProps<RootStackParams, 'Block'>) {
  // a cota já vem com o bloco: o botão da dica não aparece para depois sumir; o avatar vai ao baú
  const avatar = useMe((me) => me.user.avatar).data;
  return (
    <BlockScreen
      {...props}
      renderHint={(request) => (
        <HintPanel request={request} onOpenPlan={() => props.navigation.navigate('Plan')} />
      )}
      renderOpening={(request) => <ChestReveal {...request} avatar={avatar} />}
    />
  );
}

/**
 * Os exemplos do protótipo Entrar ("Exemplo: entrar" e "Exemplo: senha errada") usam a conta de
 * demonstração do mock, que é o servidor deste app de demonstração.
 */
const DEMO: DemoAccount = {
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  wrongPassword: DEMO_WRONG_PASSWORD,
};

export function LoginRoute(props: NativeStackScreenProps<RootStackParams, 'Login'>) {
  return <LoginScreen {...props} demo={DEMO} />;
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
      onBack={() => navigation.goBack()}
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

/**
 * Um navegador só, com telas que dependem da sessão (fluxo de autenticação do React Navigation).
 * A primeira tela do grupo é a que abre: depois de a sessão expirar, Entrar vem antes.
 */
export function RootNavigator() {
  const { session, avatarSetup, avatarOnFirstLogin } = useServices();
  // Fora de uma tela, o useNavigation devolve o navegador raiz (S13: Voltar às missões).
  const navigation = useNavigation<NavigationProp<RootStackParams>>();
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
  const login = <Stack.Screen key="Login" name="Login" component={LoginRoute} />;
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
                <Stack.Screen name="Tabs" component={TabsNavigator} />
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
                <Stack.Screen name="Search" component={SearchRoute} />
                <Stack.Screen name="PublicProfile" component={PublicProfileRoute} />
                <Stack.Screen name="Follows" component={FollowsRoute} />
                <Stack.Screen
                  name="Settings"
                  component={SettingsRoute}
                  options={{ presentation: 'modal' }}
                />
                <Stack.Screen
                  name="EditAvatar"
                  component={CreateAvatarRoute}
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
      {gameOn ? (
        <LevelUpCelebration
          onMissions={() => navigation.navigate('Tabs', { screen: 'Missions' })}
        />
      ) : null}
    </>
  );
}
