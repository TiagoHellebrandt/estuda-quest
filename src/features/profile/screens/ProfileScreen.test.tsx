import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';
import { tokens } from '@/theme';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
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

describe('Nível e roupas no perfil (S15)', () => {
  it('mostra o nível e o XP que falta no nível', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 650; // nível 3 com 150 de 400
    await open();
    expect(await screen.findByText('Nível 3')).toBeOnTheScreen();
    expect(screen.getByLabelText('XP do nível 3: 150 de 400')).toBeOnTheScreen();
  });

  it('roupa bloqueada aparece em sombra, sem o nome, com o nível que a libera', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 500; // nível 3: roupas dos níveis 2 e 3
    await open();
    expect(await screen.findByLabelText('Roupa liberada: Boné de estudante')).toBeOnTheScreen();
    expect(screen.getByLabelText('Roupa liberada: Óculos redondos')).toBeOnTheScreen();
    expect(screen.getByLabelText('Roupa bloqueada, libera no nível 4')).toBeOnTheScreen();
    // sombra com contraste: fundo claro e contorno tracejado, nunca o cinza do skeleton (4,3:1)
    expect(screen.getByTestId('outfit-shadow-outfit-3')).toHaveStyle({
      backgroundColor: tokens.color.background,
      borderColor: tokens.color.border,
      borderStyle: 'dashed',
    });
    expect(screen.queryByText('Moletom da turma')).toBeNull();
    expect(screen.getAllByLabelText(/Roupa bloqueada/)).toHaveLength(5);
  });
});

describe('Carregando o perfil (R13)', () => {
  it('mostra o skeleton dos selos, não spinner, e depois os selos', async () => {
    const release = holdApiReads();
    await open();
    expectSkeletonNotSpinner('profile-skeleton');
    release();
    expect(
      await screen.findByLabelText('Conquista bloqueada: Primeiro bloco perfeito'),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('profile-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
