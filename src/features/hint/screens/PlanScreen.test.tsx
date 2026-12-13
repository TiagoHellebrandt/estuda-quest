import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_PREMIUM_EMAIL } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
import { PlanScreen } from './PlanScreen';

const Stack = createNativeStackNavigator<RootStackParams>();

async function open(email: string) {
  const services = createTestServices();
  await services.auth.login(email, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Plan" component={PlanScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

beforeEach(() => {
  resetMock({ seed: 2026, now: Date.parse('2026-12-12T15:00:00.000Z'), faults: 'off' });
});

describe('Plano e dicas da IA (S17)', () => {
  it('mostra o plano Freemium, o contador de hoje e o que o Premium muda', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.hintsUsed.set('2026-12-12', 2);
    await open(DEMO_EMAIL);
    expect(await screen.findByText('Seu plano: Freemium')).toBeOnTheScreen();
    expect(screen.getByText('2 de 3 dicas hoje')).toBeOnTheScreen();
    expect(screen.getByText('Premium: dicas de IA sem limite.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Fechar a tela do Plano' })).toBeOnTheScreen();
  });

  it('no Premium, diz que não há limite e não mostra contador', async () => {
    await open(DEMO_PREMIUM_EMAIL);
    expect(await screen.findByText('Seu plano: Premium')).toBeOnTheScreen();
    expect(screen.getByText('Você tem dicas sem limite.')).toBeOnTheScreen();
    expect(screen.queryByText(/dicas hoje/)).toBeNull();
  });

  it('se o GET /me falhar, oferece tentar de novo', async () => {
    const services = createTestServices();
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Plan" component={PlanScreen} />
        </Stack.Navigator>
      </NavigationContainer>,
      services, // sem login: o /me responde 401
    );
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
    await fireEvent.press(retry);
    expect(screen.queryByText(/Seu plano/)).toBeNull();
  });
});

describe('Carregando o plano (R13)', () => {
  it('mostra o skeleton dos cartões, não spinner, e depois o plano', async () => {
    const release = holdApiReads();
    await open(DEMO_EMAIL);
    expectSkeletonNotSpinner('plan-skeleton');
    release();
    expect(await screen.findByText('Seu plano: Freemium')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
