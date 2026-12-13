import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { missionsFor } from '../../../../mock/core/routes/missions';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
  type TestServices,
} from '../../../../test/utils';
import { MissionsScreen } from './MissionsScreen';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const DAY = '2026-12-12';
const Stack = createNativeStackNavigator<RootStackParams>();

function MapStub() {
  return <Text>tela do mapa</Text>;
}

async function open(): Promise<TestServices> {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Missions" component={MissionsScreen} />
        <Stack.Screen name="Map" component={MapStub} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  return services;
}

const demoUser = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Missões do dia (S12)', () => {
  it('missão inválida mostra as padrão sem erro para o aluno', async () => {
    getMock().faults.set('missionsInvalid', 'on');
    const services = await open();
    expect(await screen.findByText('Responda 10 questões')).toBeOnTheScreen();
    expect(screen.getByText('Acerte 5 questões')).toBeOnTheScreen();
    expect(screen.getByText('Complete 1 bloco')).toBeOnTheScreen();
    expect(screen.queryByText(/Tentar de novo/)).toBeNull();
    expect(screen.queryByText(/Não deu/)).toBeNull();
    // o aluno não vê erro, mas o aviso vai para o reportError
    expect(services.reporter.report).toHaveBeenCalled();
  });

  it('missões válidas do servidor aparecem com o progresso do dia', async () => {
    const missions = missionsFor(DAY);
    await open();
    for (const mission of missions) {
      expect(await screen.findByText(mission.title)).toBeOnTheScreen();
      expect(
        screen.getByLabelText(`Progresso de ${mission.title}: 0 de ${mission.target}`),
      ).toBeOnTheScreen();
    }
    expect(screen.queryByRole('button', { name: /Resgatar/ })).toBeNull();
  });

  it('missão concluída resgata o XP conferido pelo servidor e não resgata duas vezes', async () => {
    const user = demoUser();
    user.today = { day: DAY, answered: 40, correct: 30, fastCorrect: 15, blocksCompleted: 4 };
    const [first] = missionsFor(DAY);
    const services = await open();
    const claim = await screen.findByRole('button', {
      name: `Resgatar ${first.rewardXp} XP de ${first.title}`,
    });
    // o resgate termina dentro do act: a resposta do servidor não chega fora dele
    await act(async () => {
      fireEvent.press(claim);
    });
    expect(
      await screen.findByText(`+${first.rewardXp} XP. Confirmado pelo servidor.`),
    ).toBeOnTheScreen();
    expect(screen.getByText('Resgatada')).toBeOnTheScreen();
    expect(user.xp).toBe(first.rewardXp);
    expect(
      screen.queryByRole('button', { name: `Resgatar ${first.rewardXp} XP de ${first.title}` }),
    ).toBeNull();
    expect(screen.getByLabelText(`${first.title}: resgatada`)).toBeOnTheScreen();
    // o /me é buscado de novo depois do resgate: espera terminar antes de fechar o teste
    await waitFor(() => expect(services.queryClient.isFetching()).toBe(0));
  });

  it('o servidor ainda não conta a missão (409 MISSION_NOT_DONE): avisa com ícone e texto, sem resgatar', async () => {
    const user = demoUser();
    user.today = { day: DAY, answered: 40, correct: 30, fastCorrect: 15, blocksCompleted: 4 };
    const [first] = missionsFor(DAY);
    await open();
    const claim = await screen.findByRole('button', {
      name: `Resgatar ${first.rewardXp} XP de ${first.title}`,
    });
    // o app viu a missão feita, mas o servidor ainda não conta o progresso
    user.today = { day: DAY, answered: 0, correct: 0, fastCorrect: 0, blocksCompleted: 0 };
    await act(async () => {
      fireEvent.press(claim);
    });
    expect(
      await screen.findByText(
        'O servidor ainda não conta esta missão como concluída. Tente de novo daqui a pouco.',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('claim-failure-icon', { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    expect(user.xp).toBe(0);
  });

  it('missão padrão concluída mostra o progresso, mas não oferece resgate que o servidor recusaria', async () => {
    getMock().faults.set('missionsInvalid', 'on');
    demoUser().today = { day: DAY, answered: 40, correct: 30, fastCorrect: 15, blocksCompleted: 4 };
    await open();
    expect(
      await screen.findByLabelText('Progresso de Responda 10 questões: 10 de 10'),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Resgatar/ })).toBeNull();
  });
});

const NOTHING = { day: DAY, answered: 0, correct: 0, fastCorrect: 0, blocksCompleted: 0 };
const ALL = { day: DAY, answered: 40, correct: 30, fastCorrect: 15, blocksCompleted: 4 };
const STAT = {
  ANSWER_QUESTIONS: 'answered',
  CORRECT_ANSWERS: 'correct',
  FAST_CORRECT: 'fastCorrect',
  COMPLETE_BLOCKS: 'blocksCompleted',
} as const;

describe('Missões do dia como no protótipo (F13-T07)', () => {
  it('o resumo mostra o anel, quantas foram feitas e o prazo pelo horário do servidor', async () => {
    const [first] = missionsFor(DAY);
    demoUser().today = { ...NOTHING, [STAT[first.kind]]: first.target };
    await open();
    expect(await screen.findByText('1 missão feita')).toBeOnTheScreen();
    expect(screen.getByText('1/3')).toBeOnTheScreen();
    expect(screen.getByLabelText('1 de 3 missões feitas')).toBeOnTheScreen();
    expect(
      screen.getByText('Renovam à meia-noite de Brasília · faltam 12 h 0 min'),
    ).toBeOnTheScreen();
  });

  it('com as três concluídas o resumo diz que foram todas', async () => {
    demoUser().today = ALL;
    await open();
    expect(await screen.findByText('Todas feitas hoje')).toBeOnTheScreen();
    expect(screen.getByText('3/3')).toBeOnTheScreen();
  });

  it('o cartão de nível mostra o XP do servidor e quanto falta para a próxima roupa', async () => {
    demoUser().xp = 1360;
    await open();
    expect(await screen.findByText('Nível 4')).toBeOnTheScreen();
    expect(screen.getByText('460/500 XP')).toBeOnTheScreen();
    expect(screen.getByLabelText('XP do nível 4: 460 de 500')).toBeOnTheScreen();
    expect(screen.getByText('Faltam 40 XP para a roupa do nível 5.')).toBeOnTheScreen();
  });

  it('sem roupa nova pela frente, o cartão fala só do próximo nível', async () => {
    demoUser().xp = 3500;
    await open();
    expect(await screen.findByText('Faltam 900 XP para o nível 9.')).toBeOnTheScreen();
  });

  it('cada missão tem a explicação, o selo de XP e o botão Resgatar quando concluída', async () => {
    demoUser().today = ALL;
    const missions = missionsFor(DAY);
    await open();
    expect(
      await screen.findByText('Feitas para você a partir das suas últimas respostas'),
    ).toBeOnTheScreen();
    for (const mission of missions) {
      expect(screen.getByTestId(`mission-hint-${mission.id}`)).toBeOnTheScreen();
      expect(screen.getByTestId(`mission-reward-${mission.id}`)).toHaveTextContent(
        `+${mission.rewardXp} XP`,
      );
      expect(screen.getAllByText(`${mission.target} de ${mission.target}`).length).toBeGreaterThan(
        0,
      );
    }
    expect(screen.getAllByText(/^Resgatar \+\d+ XP$/)).toHaveLength(3);
  });

  it('nas missões padrão a linha diz que são as de sempre', async () => {
    getMock().faults.set('missionsInvalid', 'on');
    await open();
    expect(await screen.findByText('Missões de sempre para hoje')).toBeOnTheScreen();
    expect(screen.queryByText(/Feitas para você/)).toBeNull();
  });

  it('explica como funciona em quatro passos e leva ao mapa', async () => {
    await open();
    expect(await screen.findByText('Como funciona')).toBeOnTheScreen();
    for (const step of [
      'Todo dia saem 3 missões novas, pensadas a partir das suas últimas respostas.',
      'O progresso conta sozinho enquanto você abre baús no mapa.',
      'Terminou uma missão? Toque em Resgatar e o XP entra na hora.',
      'XP sobe o seu nível, e cada nível novo libera uma roupa. Missão não dá pontos no ranking: lá contam só as questões da semana.',
    ]) {
      expect(screen.getByText(step)).toBeOnTheScreen();
    }
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Ir para o mapa' }));
    });
    expect(await screen.findByText('tela do mapa')).toBeOnTheScreen();
  });
});

describe('Carregando as missões (R13)', () => {
  it('mostra o skeleton das missões, não spinner, e depois as missões', async () => {
    const [first] = missionsFor(DAY);
    const release = holdApiReads();
    await open();
    expectSkeletonNotSpinner('missions-skeleton');
    release();
    expect(await screen.findByText(first.title)).toBeOnTheScreen();
    expect(screen.queryByTestId('missions-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
