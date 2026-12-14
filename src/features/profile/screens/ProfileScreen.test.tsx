import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { act, fireEvent, screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';
import { tokens } from '@/theme';
import { Text } from '@/ui';
import * as motion from '@/ui/useReduceMotion';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
  type TestServices,
} from '../../../../test/utils';
import { ProfileScreen } from './ProfileScreen';

// 12/12/2026 é sábado; 9, 10 e 11 são quarta, quinta e sexta.
const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

function BlockStub() {
  return <Text>Tela do bloco</Text>;
}

function MapStub() {
  return <Text>Tela do mapa</Text>;
}

function FollowsStub({ route }: NativeStackScreenProps<RootStackParams, 'Follows'>) {
  return <Text>{`Lista: ${route.params.tab}`}</Text>;
}

function setUser(days: string[], questionsAnswered: number) {
  const user = getMock().db.findUserByEmail(DEMO_EMAIL)!;
  user.activeDays = new Set(days);
  user.questionsAnswered = questionsAnswered;
}

async function open(): Promise<TestServices> {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Block" component={BlockStub} />
        <Stack.Screen name="Map" component={MapStub} />
        <Stack.Screen name="Follows" component={FollowsStub} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  return services;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterEach(() => {
  jest.restoreAllMocks();
});
afterAll(() => setDeviceOnline(true));

describe('Cabeçalho do perfil como em PerfilNovo.dc.html (S15)', () => {
  it('mostra o personagem, o nome, o nível, os pontos da semana, o XP e os seguidores', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.weekPoints = 1318;
    await open();
    expect(await screen.findByRole('header', { name: 'Você' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Seu personagem')).toBeOnTheScreen();
    expect(screen.getByText('Nível 1 · 1.318 pontos na semana')).toBeOnTheScreen();
    expect(screen.getByText('0/200 XP')).toBeOnTheScreen();
    expect(screen.getByLabelText('Experiência até o nível 2: 0 de 200')).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: 'Ver os seus 0 seguidores' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Ver os 0 alunos que você segue' }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Abrir as configurações' })).toBeOnTheScreen();
    expect(screen.queryByText('Meu perfil')).toBeNull();
    expect(screen.queryByText('Pesquisar alunos')).toBeNull();
  });

  it('o XP do nível vem do servidor: 650 de XP é o nível 3 com 150 de 400', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 650;
    await open();
    expect(await screen.findByText('Nível 3 · 0 pontos na semana')).toBeOnTheScreen();
    expect(screen.getByText('150/400 XP')).toBeOnTheScreen();
    expect(screen.getByLabelText('Experiência até o nível 4: 150 de 400')).toBeOnTheScreen();
  });

  it('os seguidores e quem o aluno segue vêm do servidor e abrem a lista', async () => {
    const other = getMock().db.findUserByEmail('aluno1@estudaquest.test')!;
    const me = getMock().db.findUserByEmail(DEMO_EMAIL)!;
    other.following.add(me.id);
    me.following.add(other.id);
    getMock().db.findUserByEmail('aluno2@estudaquest.test')!.following.add(me.id);
    await open();
    expect(await screen.findByText('2')).toBeOnTheScreen();
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Ver o aluno que você segue' }),
    );
    expect(await screen.findByText('Lista: following')).toBeOnTheScreen();
  });
});

describe('Aluno novo: streak zerado e o primeiro baú (PerfilNovo.dc.html)', () => {
  it('mostra 0 dias de streak com a gota e o botão que abre o mapa', async () => {
    setUser([], 0);
    await open();
    expect(await screen.findByText('0 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('Responda um baú hoje para acender o fogo.')).toBeOnTheScreen();
    expect(screen.getByTestId('streak-drop')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir o primeiro baú' }));
    expect(await screen.findByText('Tela do mapa')).toBeOnTheScreen();
  });

  it('quem já respondeu não vê o botão do primeiro baú', async () => {
    setUser(['2026-12-11'], 5);
    await open();
    expect(await screen.findByText('1 dia')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Abrir o primeiro baú' })).toBeNull();
  });
});

describe('Conquistas no perfil (S15)', () => {
  it('sem conquista: "0 de 3", cadeados e o que falta para cada uma', async () => {
    setUser([], 0);
    await open();
    expect(await screen.findByRole('header', { name: 'Conquistas' })).toBeOnTheScreen();
    expect(screen.getByText('· 0 de 3')).toBeOnTheScreen();
    expect(screen.getByText('Primeiro bloco perfeito')).toBeOnTheScreen();
    expect(screen.getByText('Falta acertar as 5 questões de um baú.')).toBeOnTheScreen();
    expect(screen.getByText('7 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('Falta responder 7 dias seguidos.')).toBeOnTheScreen();
    expect(screen.getByText('100 questões')).toBeOnTheScreen();
    expect(screen.getByText('Faltam 100 questões.')).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^Conquista bloqueada/)).toHaveLength(3);
  });

  it('a liberada aparece cheia; as começadas mostram a barra com o quanto já foi', async () => {
    setUser(['2026-12-09', '2026-12-10', '2026-12-11'], 78);
    getMock().db.findUserByEmail(DEMO_EMAIL)!.achievements = [
      { code: 'FIRST_PERFECT_BLOCK', unlockedAt: '2026-12-12T12:00:00.000Z' },
    ];
    await open();
    expect(
      await screen.findByLabelText('Conquista liberada: Primeiro bloco perfeito. Liberado hoje'),
    ).toBeOnTheScreen();
    expect(screen.getByText('· 1 de 3')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Conquista bloqueada: 7 dias de streak. 3 de 7 dias'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Conquista bloqueada: 100 questões. 78 de 100')).toBeOnTheScreen();
    expect(screen.getByText('78 de 100')).toBeOnTheScreen();
  });
});

describe('Guarda-roupa no perfil (S15)', () => {
  it('aluno novo: "0 de 7", o texto das sombras e as 7 sombras com o nível', async () => {
    await open();
    expect(await screen.findByRole('header', { name: 'Guarda-roupa' })).toBeOnTheScreen();
    expect(screen.getByText('· 0 de 7')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'As sombras são as roupas que você ganha subindo de nível. A primeira chega no nível 2.',
      ),
    ).toBeOnTheScreen();
    for (const level of [2, 3, 4, 5, 6, 7, 8]) {
      expect(screen.getByLabelText(`Roupa escondida, libera no nível ${level}`)).toBeOnTheScreen();
      expect(screen.getByText(`Nível ${level}`)).toBeOnTheScreen();
    }
    expect(screen.getByTestId('outfit-shadow-outfit-1')).toHaveStyle({
      backgroundColor: tokens.color.locked,
      borderStyle: 'dashed',
    });
  });

  it('a roupa liberada mostra o nome; a escondida, só a sombra', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 500; // nível 3: roupas dos níveis 2 e 3
    await open();
    expect(await screen.findByLabelText('Boné azul, liberada no nível 2')).toBeOnTheScreen();
    expect(screen.getByLabelText('Bolsa de explorador, liberada no nível 3')).toBeOnTheScreen();
    expect(screen.getByText('· 2 de 7')).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^Roupa escondida/)).toHaveLength(5);
    expect(screen.queryByText('Óculos de proteção')).toBeNull();
  });
});

describe('Carregando o perfil (R13)', () => {
  it('mostra o skeleton dos selos, não spinner, e depois os selos', async () => {
    const release = holdApiReads();
    await open();
    expectSkeletonNotSpinner('profile-skeleton');
    release();
    expect(
      await screen.findByLabelText(/^Conquista bloqueada: Primeiro bloco perfeito/),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('profile-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});

describe('Streak no perfil (R03)', () => {
  it('mostra o streak que o servidor mandou e pede a resposta de hoje', async () => {
    setUser(['2026-12-09', '2026-12-10', '2026-12-11'], 15);
    await open();
    expect(await screen.findByText('3 dias')).toBeOnTheScreen();
    expect(screen.getByText('SEQUÊNCIA DIÁRIA (STREAK) · VALE ×1,2 NOS PONTOS')).toBeOnTheScreen();
    expect(screen.getByText('Responda hoje para manter o streak.')).toBeOnTheScreen();
  });

  it('com o dia de hoje contado, diz que hoje já contou', async () => {
    setUser(['2026-12-10', '2026-12-11', '2026-12-12'], 15);
    await open();
    expect(await screen.findByText('3 dias')).toBeOnTheScreen();
    expect(screen.getByText('Hoje já contou.')).toBeOnTheScreen();
  });

  it('offline, mantém o último valor do servidor e não soma a resposta da fila', async () => {
    setUser(['2026-12-11'], 5);
    const services = await open();
    expect(await screen.findByText('1 dia')).toBeOnTheScreen();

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
    expect(screen.getByText('1 dia')).toBeOnTheScreen();
    expect(screen.queryByText('2 dias')).toBeNull();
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
    expect(screen.getByText('Responda um baú hoje para acender o fogo.')).toBeOnTheScreen();
    expect(screen.queryByText('Streak perdido')).toBeNull();
  });
});

describe('Semana do streak (Perfil.dc.html)', () => {
  it('mostra a semana atual, de segunda a domingo, com o que o servidor contou', async () => {
    setUser(['2026-12-09', '2026-12-10', '2026-12-11'], 15);
    await open();
    expect(await screen.findByText('3 dias')).toBeOnTheScreen();
    expect(screen.getByLabelText('Semana atual')).toBeOnTheScreen();
    for (const label of [
      'Seg 7, sem bloco',
      'Ter 8, sem bloco',
      'Qua 9, feito',
      'Qui 10, feito',
      'Sex 11, feito',
      'Sáb 12, hoje, ainda não',
      'Dom 13, domingo não quebra o streak',
    ]) {
      expect(screen.getByLabelText(label)).toBeOnTheScreen();
    }
    const hidden = { includeHiddenElements: true };
    expect(screen.getAllByText('S', hidden)).toHaveLength(3);
    expect(screen.getAllByText('Q', hidden)).toHaveLength(2);
    expect(screen.getByText('T', hidden)).toBeOnTheScreen();
    expect(screen.getByText('D', hidden)).toBeOnTheScreen();
    expect(screen.getAllByTestId('week-flame', hidden)).toHaveLength(3);
    expect(
      screen.getByText(
        'O streak conta de segunda a sábado. Domingo não quebra. O dia vira à meia-noite de Brasília, pelo relógio do servidor.',
      ),
    ).toBeOnTheScreen();
  });

  it('com o dia de hoje contado, o sábado aparece como feito hoje', async () => {
    setUser(['2026-12-10', '2026-12-11', '2026-12-12'], 15);
    await open();
    expect(await screen.findByLabelText('Sáb 12, feito hoje')).toBeOnTheScreen();
    expect(screen.getByLabelText('Qua 9, sem bloco')).toBeOnTheScreen();
  });

  it('sem streak aceso, a semana não aparece', async () => {
    setUser([], 0);
    await open();
    expect(await screen.findByText('0 dias de streak')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Semana atual')).toBeNull();
  });
});

describe('Tela do streak perdido (StreakPerdido.dc.html)', () => {
  it('abre por cima do perfil com o aviso, o selo de fogo e o botão que leva ao mapa', async () => {
    setUser(['2026-12-01', '2026-12-02'], 10);
    await open();
    expect(await screen.findByRole('header', { name: 'Seu streak acabou' })).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Um dia ficou sem nenhum bloco respondido. O streak conta de segunda a sábado e o domingo não quebra.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText('Para o selo de fogo')).toBeOnTheScreen();
    expect(screen.getByText('7 dias')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'A conta é feita pelo servidor no horário de Brasília. Mudar o relógio do celular não cria nem salva streak.',
      ),
    ).toBeOnTheScreen();
    const hidden = { includeHiddenElements: true };
    expect(screen.getByTestId('lost-cloud', hidden)).toBeOnTheScreen();
    expect(screen.getAllByTestId('rain-drop', hidden)).toHaveLength(7);
    expect(screen.getByTestId('character-sad', hidden)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Começar um novo streak hoje' }));
    expect(await screen.findByText('Tela do mapa')).toBeOnTheScreen();
  });

  it('com o selo de fogo já ganho, não mostra quantos dias faltam para ele', async () => {
    setUser(['2026-12-01', '2026-12-02'], 10);
    getMock().db.findUserByEmail(DEMO_EMAIL)!.achievements = [
      { code: 'STREAK_7', unlockedAt: '2026-11-20T15:00:00.000Z' },
    ];
    await open();
    expect(await screen.findByRole('header', { name: 'Seu streak acabou' })).toBeOnTheScreen();
    expect(screen.queryByText('Para o selo de fogo')).toBeNull();
  });

  it('com reduzir movimento, a chuva fica parada e a fumaça some (como no .rm do protótipo)', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    setUser(['2026-12-01', '2026-12-02'], 10);
    await open();
    expect(await screen.findByRole('header', { name: 'Seu streak acabou' })).toBeOnTheScreen();
    const hidden = { includeHiddenElements: true };
    expect(screen.getAllByTestId('rain-drop', hidden)).toHaveLength(7);
    expect(screen.queryAllByTestId('lost-smoke', hidden)).toHaveLength(0);
  });

  it('não abre com o streak aceso nem para quem nunca respondeu', async () => {
    setUser([], 0);
    await open();
    expect(await screen.findByText('0 dias de streak')).toBeOnTheScreen();
    expect(screen.queryByText('Seu streak acabou')).toBeNull();
  });

  it('não abre com o streak aceso', async () => {
    setUser(['2026-12-10', '2026-12-11', '2026-12-12'], 15);
    await open();
    expect(await screen.findByLabelText('Sáb 12, feito hoje')).toBeOnTheScreen();
    expect(screen.queryByText('Seu streak acabou')).toBeNull();
  });
});
