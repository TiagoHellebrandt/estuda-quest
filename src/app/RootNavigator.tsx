import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { BlockScreen } from '@/features/block/screens/BlockScreen';
import { MapScreen } from '@/features/block/screens/MapScreen';
import { ResultScreen } from '@/features/block/screens/ResultScreen';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { ScreenState } from '@/ui';

const Stack = createNativeStackNavigator<RootStackParams>();

/**
 * Um navegador só, com telas que dependem da sessão (fluxo de autenticação do React Navigation).
 * A primeira tela do grupo é a que abre: depois de a sessão expirar, Entrar vem antes.
 */
export function RootNavigator() {
  const { session } = useServices();
  const status = useStore(session, (s) => s.status);
  const expired = useStore(session, (s) => s.signOutReason === 'expired');

  if (status === 'unknown') {
    return (
      <ScreenState status="loading" loadingLabel={texts.loading}>
        {null}
      </ScreenState>
    );
  }

  const welcome = <Stack.Screen key="Welcome" name="Welcome" component={WelcomeScreen} />;
  const login = <Stack.Screen key="Login" name="Login" component={LoginScreen} />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {status === 'signedIn' ? (
        <>
          <Stack.Screen name="Map" component={MapScreen} />
          <Stack.Screen
            name="Block"
            component={BlockScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="Result"
            component={ResultScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
        </>
      ) : expired ? (
        [login, welcome]
      ) : (
        [welcome, login]
      )}
    </Stack.Navigator>
  );
}
