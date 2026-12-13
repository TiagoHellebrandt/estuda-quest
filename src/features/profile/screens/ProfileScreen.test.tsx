import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, renderWithServices } from '../../../../test/utils';
import { ProfileScreen } from './ProfileScreen';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

async function open() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Selos no perfil (S15)', () => {
  it('a conquista liberada vira selo; as outras aparecem bloqueadas', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.achievements = [
      { code: 'FIRST_PERFECT_BLOCK', unlockedAt: '2026-12-11T15:00:00.000Z' },
    ];
    await open();
    expect(
      await screen.findByLabelText('Conquista liberada: Primeiro bloco perfeito'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Conquista bloqueada: 7 dias de streak')).toBeOnTheScreen();
    expect(screen.getByLabelText('Conquista bloqueada: 100 questões')).toBeOnTheScreen();
  });

  it('sem conquista, os três selos aparecem bloqueados', async () => {
    await open();
    expect(
      await screen.findByLabelText('Conquista bloqueada: Primeiro bloco perfeito'),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText(/Conquista liberada/)).toBeNull();
  });
});
