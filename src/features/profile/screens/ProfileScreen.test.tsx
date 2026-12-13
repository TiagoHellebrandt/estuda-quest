import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
<<<<<<< HEAD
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
=======
import { act, fireEvent, screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';
import { Text } from '@/ui';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { ProfileScreen } from './ProfileScreen';

// 12/12/2026 é sábado; 9, 10 e 11 são quarta, quinta e sexta.
const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

function BlockStub() {
  return <Text>Tela do bloco</Text>;
}

function setUser(days: string[], questionsAnswered: number) {
  const user = getMock().db.findUserByEmail(DEMO_EMAIL)!;
  user.activeDays = new Set(days);
  user.questionsAnswered = questionsAnswered;
}

async function open(): Promise<TestServices> {
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Profile" component={ProfileScreen} />
<<<<<<< HEAD
=======
        <Stack.Screen name="Block" component={BlockStub} />
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
<<<<<<< HEAD
=======
  return services;
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
<<<<<<< HEAD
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
=======
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('Streak no perfil (R03)', () => {
  it('mostra o streak que o servidor mandou e pede a resposta de hoje', async () => {
    setUser(['2026-12-09', '2026-12-10', '2026-12-11'], 15);
    await open();
    expect(await screen.findByText('3 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('Responda hoje para manter o streak.')).toBeOnTheScreen();
  });

  it('com o dia de hoje contado, diz que hoje já contou', async () => {
    setUser(['2026-12-10', '2026-12-11', '2026-12-12'], 15);
    await open();
    expect(await screen.findByText('3 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('Hoje já contou.')).toBeOnTheScreen();
  });

  it('offline, mantém o último valor do servidor e não soma a resposta da fila', async () => {
    setUser(['2026-12-11'], 5);
    const services = await open();
    expect(await screen.findByText('1 dia de streak')).toBeOnTheScreen();

    await act(async () => {
      setDeviceOnline(false);
      services.network.set(false);
      services.queue.getState().enqueue(
        {
          answerId: '0b9f6c7e-2d4a-4f1b-8c3e-5a6d7e8f9a0b',
          blockId: getMock().data.blocks[0].id,
          questionId: getMock().data.blocks[0].questions[0].id,
          alternativeId: getMock().data.blocks[0].questions[0].alternatives[0].id,
          elapsedMs: 5000,
          answeredAtClient: new Date(NOW).toISOString(),
          leftAppDuringQuestion: false,
        },
        10,
      );
    });

    expect(await screen.findByText('Atualiza quando a internet voltar.')).toBeOnTheScreen();
    expect(screen.getByText('1 dia de streak')).toBeOnTheScreen();
    expect(screen.queryByText('2 dias de streak')).toBeNull();
  });
});

describe('Streak perdido (S16)', () => {
  it('com o streak zerado depois de já ter respondido, avisa e leva a um bloco', async () => {
    setUser(['2026-12-01', '2026-12-02'], 10);
    await open();
    expect(await screen.findByRole('header', { name: 'Streak perdido' })).toBeOnTheScreen();
    expect(screen.getByText('0 dias de streak')).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Responder um bloco para começar um novo streak' }),
    );
    expect(await screen.findByText('Tela do bloco')).toBeOnTheScreen();
  });

  it('quem nunca respondeu não vê streak perdido', async () => {
    setUser([], 0);
    await open();
    expect(await screen.findByText('0 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('Responda um bloco para começar o seu streak.')).toBeOnTheScreen();
    expect(screen.queryByText('Streak perdido')).toBeNull();
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
  });
});
