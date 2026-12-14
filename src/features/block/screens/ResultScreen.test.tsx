import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, screen, within } from '@testing-library/react-native';

import type { RootStackParams, TabParams } from '@/lib/navigation';
import { Text } from '@/ui';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { blockKey } from '../hooks/useBlock';
import { ResultScreen } from './ResultScreen';

// S10 Resultado do bloco, fiel a docs/prototype/source/Resultado.dc.html.

const Stack = createNativeStackNavigator<RootStackParams>();

const BLOCK_ID = '3f1c2d4e-5a6b-4c7d-8e9f-000000000003';
const ANSWER_ID = '7d9f1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b';

const answer = {
  answerId: ANSWER_ID,
  blockId: BLOCK_ID,
  questionId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000101',
  alternativeId: 'a',
  elapsedMs: 1000,
  answeredAtClient: '2026-12-13T15:00:00.000Z',
  leftAppDuringQuestion: false,
};

const perfect: RootStackParams['Result'] = {
  blockId: BLOCK_ID,
  chest: 3,
  subject: 'quimica',
  total: 5,
  breakdown: {
    correct: 5,
    perCorrect: 10,
    correctPoints: 50,
    fast: 3,
    perFast: 5,
    fastPoints: 15,
    multiplier: 1.2,
    total: 78,
  },
  answerIds: [ANSWER_ID],
  celebratedBefore: [],
};

const partial: RootStackParams['Result'] = {
  ...perfect,
  breakdown: {
    correct: 3,
    perCorrect: 10,
    correctPoints: 30,
    fast: 1,
    perFast: 5,
    fastPoints: 5,
    multiplier: 1,
    total: 35,
  },
};

function TabsStub({ route }: { route: { params?: { screen?: keyof TabParams } } }) {
  return <Text>{`Aba ${route.params?.screen ?? 'Map'}`}</Text>;
}

async function openResult(
  params: RootStackParams['Result'],
  prepare?: (services: TestServices) => void,
) {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  prepare?.(services);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Result">
        <Stack.Screen name="Tabs" component={TabsStub} />
        <Stack.Screen name="Result" component={ResultScreen} initialParams={params} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  return services;
}

const row = (label: string) => screen.getByLabelText(label);

describe('Resultado do bloco (S10)', () => {
  it('bloco perfeito: baú e disciplina, título, carimbo e as linhas de pontos do protótipo', async () => {
    await openResult(perfect);
    expect(await screen.findByText('BAÚ 3 · QUÍMICA')).toBeOnTheScreen();
    // a fonte pixel do protótipo (.pxf), fina, com .04em de espaço
    expect(screen.getByText('BAÚ 3 · QUÍMICA')).toHaveStyle({
      fontFamily: 'PixelifySans_500Medium',
      letterSpacing: 0.64,
    });
    expect(screen.getByRole('header', { name: 'Bloco perfeito!' })).toBeOnTheScreen();
    expect(screen.getByText('Seus pontos')).toBeOnTheScreen();
    expect(screen.getByLabelText('78 pontos no bloco')).toBeOnTheScreen();
    expect(screen.getByText('+78')).toBeOnTheScreen();
    expect(screen.getByText('5/5', { includeHiddenElements: true })).toBeTruthy();

    expect(within(row('Acertos: 5 de 5')).getByText('5 de 5')).toBeOnTheScreen();
    expect(
      within(row('Pontos por acerto: 5 × 10 = 50')).getByText('Pontos por acerto'),
    ).toBeTruthy();
    expect(within(row('Bônus rápido (até 0:30): 3 × 5 = 15')).getByText('3 × 5 = 15')).toBeTruthy();
    expect(within(row('Streak ativo: × 1,2')).getByText('× 1,2')).toBeTruthy();
    expect(within(row('Total do bloco: 78 pontos')).getByText('78 pontos')).toBeTruthy();
  });

  it('bloco com erro: título de bloco concluído, carimbo com os acertos e streak sem multiplicador', async () => {
    await openResult(partial);
    expect(await screen.findByRole('header', { name: 'Bloco concluído!' })).toBeOnTheScreen();
    expect(screen.queryByText('Bloco perfeito!')).toBeNull();
    expect(screen.getByText('3/5', { includeHiddenElements: true })).toBeTruthy();
    expect(row('Acertos: 3 de 5')).toBeOnTheScreen();
    expect(row('Pontos por acerto: 3 × 10 = 30')).toBeOnTheScreen();
    expect(row('Bônus rápido (até 0:30): 1 × 5 = 5')).toBeOnTheScreen();
    expect(row('Streak ativo: sem streak')).toBeOnTheScreen();
    expect(row('Total do bloco: 35 pontos')).toBeOnTheScreen();
  });

  it('com as respostas do bloco confirmadas, mostra o total da semana do servidor', async () => {
    await openResult(perfect, (services) => {
      const queue = services.queue.getState();
      queue.enqueue(answer, 18);
      queue.confirm(ANSWER_ID, { totalPoints: 2000, weekPoints: 1318, questionsAnswered: 50 });
    });
    expect(
      await screen.findByText('Confirmado pelo servidor. Total da semana: 1.318'),
    ).toBeOnTheScreen();
  });

  it('com resposta do bloco ainda na fila, avisa que está enviando e não diz confirmado', async () => {
    await openResult(perfect, (services) => services.queue.getState().enqueue(answer, 18));
    expect(await screen.findByText('Enviando ao servidor…')).toBeOnTheScreen();
    expect(screen.queryByText(/Confirmado pelo servidor/)).toBeNull();
  });

  it('com resposta do bloco recusada pelo servidor (409 ou 422), avisa e não diz confirmado', async () => {
    await openResult(perfect, (services) => {
      const queue = services.queue.getState();
      queue.enqueue(answer, 18);
      queue.drop(ANSWER_ID);
    });
    expect(
      await screen.findByText(
        'O servidor não aceitou 1 resposta deste bloco. Os pontos dela não contam.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/Confirmado pelo servidor/)).toBeNull();
  });

  it('sem notícia do servidor sobre as respostas do bloco, segue como enviando', async () => {
    await openResult(perfect);
    expect(await screen.findByText('Enviando ao servidor…')).toBeOnTheScreen();
    expect(screen.queryByText(/Confirmado pelo servidor/)).toBeNull();
  });

  it('mostra o nível e o XP do servidor, com o que falta para a próxima roupa', async () => {
    await openResult(perfect);
    expect(await screen.findByText('Nível 1')).toBeOnTheScreen();
    expect(screen.getByText('0 de 200 XP. Faltam 200 para a próxima roupa.')).toBeOnTheScreen();
  });

  it('conquista que chegou durante o bloco aparece no cartão amarelo', async () => {
    const services = await openResult(perfect);
    await screen.findByText('Seus pontos');
    expect(screen.queryByText('CONQUISTA NOVA')).toBeNull();
    await act(async () => services.celebrated.getState().receive(['FIRST_PERFECT_BLOCK']));
    const card = screen.getByLabelText('Conquista nova: Primeiro bloco perfeito');
    expect(within(card).getByText('CONQUISTA NOVA')).toBeTruthy();
    expect(within(card).getByText('Primeiro bloco perfeito')).toBeTruthy();
    expect(within(card).getByText('Virou um selo no seu perfil.')).toBeTruthy();
  });

  it('conquista já celebrada antes do bloco não volta no resultado', async () => {
    await openResult({ ...perfect, celebratedBefore: ['FIRST_PERFECT_BLOCK'] }, (services) =>
      services.celebrated.getState().receive(['FIRST_PERFECT_BLOCK']),
    );
    await screen.findByText('Seus pontos');
    expect(screen.queryByText('CONQUISTA NOVA')).toBeNull();
  });

  it('diz que o próximo bloco já está carregado só quando ele está salvo', async () => {
    await openResult(perfect);
    await screen.findByText('Seus pontos');
    expect(screen.queryByText('O próximo bloco já está carregado.')).toBeNull();
  });

  it('com o próximo bloco salvo, avisa que ele já está carregado', async () => {
    await openResult(perfect, (services) =>
      services.queryClient.setQueryData(blockKey(BLOCK_ID), {
        id: '3f1c2d4e-5a6b-4c7d-8e9f-000000000004',
        index: 4,
        subject: 'fisica',
        questions: [],
      }),
    );
    expect(await screen.findByText('O próximo bloco já está carregado.')).toBeOnTheScreen();
  });

  it('o botão lima volta ao mapa com o próximo baú liberado', async () => {
    await openResult(perfect, (services) =>
      services.queryClient.setQueryData(blockKey(BLOCK_ID), {
        id: '3f1c2d4e-5a6b-4c7d-8e9f-000000000004',
        index: 4,
        subject: 'fisica',
        questions: [],
      }),
    );
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Voltar ao mapa: baú 4 liberado' }),
    );
    expect(await screen.findByText('Aba Map')).toBeOnTheScreen();
  });

  it('no último baú (o servidor não tem próximo bloco), o botão não promete baú que não existe', async () => {
    await openResult({ ...perfect, chest: 5 });
    await fireEvent.press(await screen.findByRole('button', { name: 'Voltar ao mapa' }));
    expect(screen.queryByText(/baú 6/)).toBeNull();
    expect(await screen.findByText('Aba Map')).toBeOnTheScreen();
  });

  it('Voltar à trilha abre o mapa', async () => {
    await openResult(perfect);
    await fireEvent.press(await screen.findByRole('button', { name: 'Voltar à trilha' }));
    expect(await screen.findByText('Aba Map')).toBeOnTheScreen();
  });

  it('Ver ranking abre a aba Ranking', async () => {
    await openResult(perfect);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ver ranking' }));
    expect(await screen.findByText('Aba Ranking')).toBeOnTheScreen();
  });
});
