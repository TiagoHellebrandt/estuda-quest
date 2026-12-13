import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
import { RankingScreen } from './RankingScreen';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

async function open() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Ranking" component={RankingScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

const demo = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  getMock()
    .db.users()
    .forEach((u, i) => {
      u.displayName = `Aluno ${i + 1}`;
      u.weekPoints = 0;
    });
});

describe('Ranking semanal (S14)', () => {
  it('mostra a lista com posição, nome e pontos', async () => {
    getMock().db.users()[5].weekPoints = 120;
    getMock().db.users()[6].weekPoints = 60;
    await open();
    expect(await screen.findByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(screen.getByLabelText('2º lugar, Aluno 7, 60 pontos')).toBeOnTheScreen();
  });

  it('a minha linha fica fixa com a posição que o servidor mandou', async () => {
    getMock().db.users()[5].weekPoints = 120;
    demo().weekPoints = 60;
    await open();
    expect(await screen.findByLabelText('Sua posição: 2º lugar, 60 pontos')).toBeOnTheScreen();
  });

  it('sem pontos na semana, a minha linha convida a responder', async () => {
    getMock().db.users()[5].weekPoints = 120;
    await open();
    expect(await screen.findByText('Você ainda não pontuou nesta semana')).toBeOnTheScreen();
  });

  it('ninguém pontuou: mostra o vazio', async () => {
    await open();
    expect(await screen.findByText('Ninguém pontuou nesta semana ainda')).toBeOnTheScreen();
  });
});

describe('Carregando o ranking (R13)', () => {
  it('mostra o skeleton das linhas, não spinner, e depois a lista', async () => {
    getMock().db.users()[5].weekPoints = 120;
    const release = holdApiReads();
    await open();
    expectSkeletonNotSpinner('ranking-skeleton');
    release();
    expect(await screen.findByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(screen.queryByTestId('ranking-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
