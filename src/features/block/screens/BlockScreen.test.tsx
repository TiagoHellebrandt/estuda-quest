import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { AppState, BackHandler, Text, type AppStateStatus } from 'react-native';

import { TIMED_OUT_ALTERNATIVE_ID } from '@/domain/blockRun';
import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { API_URL, getMock, resetMock } from '../../../../mock/msw';
import { server } from '../../../../mock/server';
import { setDeviceOnline } from '../../../../mock/offline';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
  type TestServices,
} from '../../../../test/utils';
import { BlockScreen } from './BlockScreen';
import { ResultScreen } from './ResultScreen';

/** O dimFrom de cada quadro do chão, para ver se o escuro do pergaminho pisca atrás do baú. */
const mockDimFrames: (number | undefined)[] = [];
jest.mock('@/ui', () => {
  const actual: typeof import('@/ui') = jest.requireActual('@/ui');
  const { FieldBackdrop } = actual;
  return {
    ...actual,
    FieldBackdrop: (props: Parameters<typeof FieldBackdrop>[0]) => {
      mockDimFrames.push(props.dimFrom);
      return <FieldBackdrop {...props} />;
    },
  };
});

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const Stack = createNativeStackNavigator<RootStackParams>();
const navigationRef = createNavigationContainerRef<RootStackParams>();

async function openBlock(services: TestServices) {
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Block" component={BlockScreen} initialParams={{ afterBlockId: null }} />
        <Stack.Screen name="Result" component={ResultScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  const block = getMock().data.blocks.find((b) => b.index === 1)!;
  await screen.findByText(block.questions[0].statement);
  return block;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A alternativa pela label do protótipo; depois de responder, a label ganha o estado no fim. */
const option = (label: string, text: string) =>
  screen.getByRole('button', { name: new RegExp(`^Alternativa ${label}: ${escapeRegExp(text)}`) });

const CONFIRM = 'Confirmar resposta';
const NEXT = 'Pegar o próximo pergaminho';
const SKIP = 'Pular animação';

/** Pega o próximo pergaminho e pula a animação dele (F13-T04b). */
async function takeNext() {
  await fireEvent.press(screen.getByRole('button', { name: NEXT }));
  await fireEvent.press(screen.getByRole('button', { name: SKIP }));
}

/** Como no protótipo: o toque escolhe e o Confirmar responde. */
async function answer(alternative: { label: string; text: string }) {
  await fireEvent.press(option(alternative.label, alternative.text));
  await fireEvent.press(screen.getByRole('button', { name: CONFIRM }));
}

/** O aviso neutro de PerguntaSaiuDoApp.dc.html. */
const AWAY_TEXT = (seconds: number) =>
  `Você saiu do app por ${seconds} s. O tempo continuou correndo, e o bônus de rapidez não vale nesta questão.`;

/** O cronômetro redondo mostra m:ss, como no protótipo (0:45, 1:00, 1:30). */
const clockLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('Questão (S07)', () => {
  it('mostra o pergaminho 1 de 5 com o timer pela dificuldade', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q = block.questions[0];
    expect(screen.getByText('PERGAMINHO 1 DE 5')).toBeOnTheScreen();
    expect(
      screen.getByRole('timer', { name: `Faltam ${q.timeLimitSec} segundos` }),
    ).toBeOnTheScreen();
    q.alternatives.forEach((a) => expect(option(a.label, a.text)).toBeOnTheScreen());
  });

  it('sem internet, o toque mostra certo ou errado na hora e a resposta entra na fila', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    setDeviceOnline(false);
    await act(async () => services.network.set(false));

    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await answer(right);
    expect(screen.getByText('Acertou! +15 pontos')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Sem internet: a resposta ficou na fila. Os pontos valem quando o servidor confirmar.',
      ),
    ).toBeOnTheScreen();

    const wrongOther = q1.alternatives.find((a) => a.id !== q1.correctAlternativeId)!;
    await fireEvent.press(option(wrongOther.label, wrongOther.text)); // segundo toque não conta
    expect(screen.queryByRole('button', { name: CONFIRM })).toBeNull();
    const items = services.queue.getState().queue.items;
    expect(items).toHaveLength(1);
    expect(items[0].answer).toMatchObject({
      questionId: q1.id,
      alternativeId: right.id,
      blockId: block.id,
    });
    expect(items[0].answer.answerId).toMatch(UUID_V4);

    await takeNext();
    const q2 = block.questions[1];
    expect(screen.getByText(q2.statement)).toBeOnTheScreen();
    expect(screen.getByText('PERGAMINHO 2 DE 5')).toBeOnTheScreen();
    const right2 = q2.alternatives.find((a) => a.id === q2.correctAlternativeId)!;
    const wrong2 = q2.alternatives.find((a) => a.id !== q2.correctAlternativeId)!;
    await answer(wrong2);
    expect(screen.getByText(`Não foi dessa vez. A certa é a ${right2.label}.`)).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(2);
  });

  it('o certo ou errado vem com ícone, além do texto', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await answer(right);
    expect(
      screen.getByTestId('answer-feedback-icon-success', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it('com o relógio falso, o timer zera e a questão conta como errada, com o gabarito', async () => {
    let now = NOW;
    const services = createTestServices({ clock: { now: () => now } });
    const block = await openBlock(services);
    setDeviceOnline(false);
    await act(async () => services.network.set(false));
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;

    now += q1.timeLimitSec * 1000; // o relógio passa do limite; o próximo tique do timer zera

    expect(
      await screen.findByText(`O tempo acabou. A certa é a ${right.label}.`),
    ).toBeOnTheScreen();
    expect(screen.getByRole('timer', { name: 'Faltam 0 segundos' })).toBeOnTheScreen();
    expect(screen.getByText('0:00')).toBeOnTheScreen();
    expect(screen.queryByText('SUA RESPOSTA')).toBeNull(); // sem toque, nenhuma marcada como sua
    const items = services.queue.getState().queue.items;
    expect(items).toHaveLength(1);
    expect(items[0].answer).toMatchObject({
      questionId: q1.id,
      alternativeId: TIMED_OUT_ALTERNATIVE_ID,
      elapsedMs: q1.timeLimitSec * 1000,
    });
    expect(items[0].answer.answerId).toMatch(UUID_V4);

    await fireEvent.press(option(right.label, right.text)); // depois de zerar, o toque não conta
    expect(services.queue.getState().queue.items).toHaveLength(1);
  });

  it('depois da quinta questão abre o resultado com os acertos e os pontos do bloco', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    setDeviceOnline(false);
    await act(async () => services.network.set(false));

    for (const [i, q] of block.questions.entries()) {
      const right = q.alternatives.find((a) => a.id === q.correctAlternativeId)!;
      await answer(right);
      const last = i === block.questions.length - 1;
      // na última, o rodapé leva ao resultado, como em PerguntaUltima
      if (last)
        await fireEvent.press(screen.getByRole('button', { name: 'Ver resultado do bloco' }));
      else await takeNext();
    }

    expect(await screen.findByRole('header', { name: 'Bloco perfeito!' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Acertos: 5 de 5')).toBeOnTheScreen();
    expect(screen.getByLabelText('75 pontos no bloco')).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(5);
  });
});

describe('Pergaminho como no protótipo (S07, F13-T04)', () => {
  it('aberta: Baú 1 com a seta, pergaminho 1 de 5, disciplina, cronômetro cheio e letras', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q = block.questions[0];
    expect(screen.getByRole('header', { name: 'Baú 1' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Voltar para o mapa' })).toBeOnTheScreen();
    expect(screen.getByText('Química')).toBeOnTheScreen();
    expect(screen.getByText(clockLabel(q.timeLimitSec))).toBeOnTheScreen();
    expect(screen.getByText('Bônus rápido ativo')).toBeOnTheScreen();
    // os traços das 5 questões: a atual e as 4 que faltam
    expect(screen.getByTestId('pip-current', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getAllByTestId('pip-next', { includeHiddenElements: true })).toHaveLength(4);
    q.alternatives.forEach((a) => {
      const button = option(a.label, a.text);
      expect(within(button).getByText(a.label)).toBeOnTheScreen(); // a letra no quadrado
      expect(within(button).getByText(a.text)).toBeOnTheScreen();
    });
    expect(
      screen.getByText('Escolha uma alternativa. A dica da IA aparece se você errar.'),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: CONFIRM })).toBeNull();
  });

  it('escolhida: o toque marca SUA ESCOLHA e só o Confirmar responde', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    setDeviceOnline(false); // a resposta fica na fila, onde dá para conferir
    await act(async () => services.network.set(false));
    const [first, second] = block.questions[0].alternatives;

    await fireEvent.press(option(first.label, first.text));
    expect(
      screen.getByRole('button', { name: `Alternativa ${first.label}: ${first.text}, escolhida` }),
    ).toBeSelected();
    expect(screen.getByText('SUA ESCOLHA')).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(0); // escolher não responde

    await fireEvent.press(option(second.label, second.text)); // muda de ideia
    expect(screen.getAllByText('SUA ESCOLHA')).toHaveLength(1);
    expect(option(first.label, first.text)).not.toBeSelected();

    await fireEvent.press(screen.getByRole('button', { name: CONFIRM }));
    const items = services.queue.getState().queue.items;
    expect(items).toHaveLength(1);
    expect(items[0].answer.alternativeId).toBe(second.id);
  });

  it('acertou rápido: CERTA na alternativa, as parcelas dos pontos e o servidor confirma', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;

    await answer(right);
    expect(screen.getByText('Acertou! +15 pontos')).toBeOnTheScreen();
    expect(screen.getByText('+10 acerto')).toBeOnTheScreen();
    expect(screen.getByText('+5 rápido')).toBeOnTheScreen();
    expect(screen.queryByText('×1,2 streak')).toBeNull(); // sem streak ativo no começo
    // o leitor de tela lê título, parcelas e aviso juntos, num quadro só
    const panel = screen.getByTestId('answer-feedback');
    expect(panel.props.accessible).toBe(true);
    expect(within(panel).getByText('Acertou! +15 pontos')).toBeOnTheScreen();
    expect(within(panel).getByText('+10 acerto')).toBeOnTheScreen();
    expect(screen.getByText('CERTA')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', {
        name: `Alternativa ${right.label}: ${right.text}, resposta certa`,
      }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: NEXT })).toBeOnTheScreen();
    await act(async () => services.sender.flush());
    expect(await screen.findByText('Confirmado pelo servidor.')).toBeOnTheScreen();
  });

  it('o servidor recusou a resposta (409): o aviso não diz "Confirmado pelo servidor."', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    server.use(
      http.post(`${API_URL}/answers`, () =>
        HttpResponse.json(
          {
            code: 'ANSWER_CONFLICT',
            message: 'Resposta repetida com outra alternativa',
            fields: {},
          },
          { status: 409 },
        ),
      ),
    );

    await answer(right);
    await act(async () => services.sender.flush());
    expect(services.queue.getState().queue.items).toEqual([]);
    expect(
      await screen.findByText('O servidor não aceitou esta resposta. Os pontos dela não contam.'),
    ).toBeOnTheScreen();
    expect(screen.queryByText('Confirmado pelo servidor.')).toBeNull();
  });

  it('errou: a certa marcada, SUA RESPOSTA na escolhida, com ícone e texto', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    const wrong = q1.alternatives.find((a) => a.id !== q1.correctAlternativeId)!;

    await answer(wrong);
    expect(screen.getByText(`Não foi dessa vez. A certa é a ${right.label}.`)).toBeOnTheScreen();
    expect(
      screen.getByTestId('answer-feedback-icon-danger', { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(screen.getByText('CERTA')).toBeOnTheScreen();
    expect(screen.getByText('SUA RESPOSTA')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', {
        name: `Alternativa ${wrong.label}: ${wrong.text}, sua resposta, errada`,
      }),
    ).toBeOnTheScreen();
    expect(screen.queryByText('Bônus rápido ativo')).toBeNull(); // respondida, sem rótulo de bônus
  });

  it('depois de 30 s o rótulo muda para "Sem bônus rápido"', async () => {
    let now = NOW;
    const services = createTestServices({ clock: { now: () => now } });
    await openBlock(services);
    now += 30_000;
    expect(await screen.findByText('Sem bônus rápido')).toBeOnTheScreen();
  });
});

describe('Folha de sair do baú (S07, F13-T04)', () => {
  function MapStub() {
    return <Text>Mapa de teste</Text>;
  }

  async function openFromMap(services: TestServices) {
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await renderWithServices(
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Tabs" component={MapStub} />
          <Stack.Screen name="Block" component={BlockScreen} />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    await act(async () => navigationRef.navigate('Block', { afterBlockId: null }));
    const block = getMock().data.blocks.find((b) => b.index === 1)!;
    await screen.findByText(block.questions[0].statement);
    return block;
  }

  it('a seta pergunta antes de sair; Continuar respondendo fecha e Voltar ao mapa sai', async () => {
    const services = createTestServices();
    const block = await openFromMap(services);

    await fireEvent.press(screen.getByRole('button', { name: 'Voltar para o mapa' }));
    expect(screen.getByText('Sair do baú agora?')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Você ainda não respondeu nenhum pergaminho. O baú 1 fica esperando no mapa.',
      ),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Continuar respondendo' }));
    expect(screen.queryByText('Sair do baú agora?')).toBeNull();
    expect(screen.getByText(block.questions[0].statement)).toBeOnTheScreen();

    const q1 = block.questions[0];
    await answer(q1.alternatives[0]);
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar para o mapa' }));
    expect(
      screen.getByText('Você respondeu 1 de 5. Suas respostas ficam salvas.'),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Voltar ao mapa' }));
    expect(await screen.findByText('Mapa de teste')).toBeOnTheScreen();
  });
});

describe('Voltar do Android no baú (S07, F13-T04)', () => {
  function MapStub() {
    return <Text>Mapa de teste</Text>;
  }

  it('o voltar do aparelho também abre a folha de sair, em vez de sair direto', async () => {
    type Handler = () => boolean | null | undefined;
    const handlers: Handler[] = [];
    const spy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler: Handler) => {
        handlers.push(handler);
        return { remove: () => void handlers.splice(handlers.indexOf(handler), 1) };
      });
    try {
      const services = createTestServices();
      await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
      await renderWithServices(
        <NavigationContainer ref={navigationRef}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={MapStub} />
            <Stack.Screen name="Block" component={BlockScreen} />
          </Stack.Navigator>
        </NavigationContainer>,
        services,
      );
      await act(async () => navigationRef.navigate('Block', { afterBlockId: null }));
      const block = getMock().data.blocks.find((b) => b.index === 1)!;
      await screen.findByText(block.questions[0].statement);

      let handled: boolean | null | undefined;
      await act(async () => {
        handled = handlers[handlers.length - 1]?.();
      });
      expect(handled).toBe(true);
      expect(screen.getByText('Sair do baú agora?')).toBeOnTheScreen();
      expect(screen.queryByText('Mapa de teste')).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});

describe('Troca de bloco na mesma tela', () => {
  it('o bloco novo começa do zero, sem a resposta do anterior', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await answer(right);
    expect(screen.getByText('Acertou! +15 pontos')).toBeOnTheScreen();
    const next = getMock().data.blocks.find((b) => b.index === 2)!;
    // o próximo bloco já foi pré-carregado: a troca não passa pelo carregando
    await waitFor(() =>
      expect(services.queryClient.getQueryData(['block', block.id])).toBeDefined(),
    );

    await act(async () => navigationRef.setParams({ afterBlockId: block.id }));

    expect(await screen.findByText(next.questions[0].statement)).toBeOnTheScreen();
    expect(screen.getByText('PERGAMINHO 1 DE 5')).toBeOnTheScreen();
    expect(screen.queryByText('Acertou! +15 pontos')).toBeNull();
    expect(screen.queryByRole('button', { name: NEXT })).toBeNull();
  });
});

describe('Anti-cola (S09)', () => {
  afterEach(() => jest.restoreAllMocks()); // devolve o AppState mesmo se uma asserção falhar

  /** Guarda os ouvintes do AppState para o teste mandar o app ao fundo e trazer de volta. */
  function appStateListeners() {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      listeners.push(listener as (state: AppStateStatus) => void);
      return { remove: () => undefined };
    });
    return (state: AppStateStatus) => act(async () => listeners.forEach((l) => l(state)));
  }

  it('o aviso amarelo diz quanto tempo o aluno ficou fora e fecha no X (PerguntaSaiuDoApp)', async () => {
    const emit = appStateListeners();
    let now = Date.parse('2026-12-12T15:00:00.000Z');
    const services = createTestServices({ clock: { now: () => now } });
    await openBlock(services);
    expect(screen.queryByTestId('away-notice')).toBeNull();

    await emit('background');
    now += 5_000;
    await emit('active');
    expect(screen.getByText(AWAY_TEXT(5))).toBeOnTheScreen();
    expect(screen.getByTestId('away-notice-icon')).toBeOnTheScreen(); // o relógio do protótipo

    // saiu de novo: o aviso fala da última saída
    await emit('background');
    now += 14_000;
    await emit('active');
    expect(screen.getByText(AWAY_TEXT(14))).toBeOnTheScreen();
    expect(screen.queryByText(AWAY_TEXT(5))).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByTestId('away-notice')).toBeNull();
    // fechar o aviso não devolve o bônus
    expect(screen.getByText('Sem bônus nesta questão')).toBeOnTheScreen();
  });

  it('o inactive do iOS não abre o aviso', async () => {
    const emit = appStateListeners();
    await openBlock(createTestServices());
    await emit('inactive');
    await emit('active');
    expect(screen.queryByTestId('away-notice')).toBeNull();
  });

  it('sair do app na questão tira o bônus de rapidez, mostra o aviso neutro e o servidor registra', async () => {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      listeners.push(listener as (state: AppStateStatus) => void);
      return { remove: () => undefined };
    });
    let now = Date.parse('2026-12-12T15:00:00.000Z');
    const services = createTestServices({ clock: { now: () => now } });
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;

    await act(async () => listeners.forEach((l) => l('background')));
    now += 14_000; // 14 s fora do app (PerguntaSaiuDoApp)
    await act(async () => listeners.forEach((l) => l('active')));
    const notice = screen.getByText(AWAY_TEXT(14));
    expect(notice).toBeOnTheScreen();
    expect(screen.getByTestId('away-notice')).toHaveProp('accessibilityLiveRegion', 'polite');
    // neutro, como o role=status do protótipo: avisa sem interromper como um alerta
    expect(screen.getByTestId('away-notice').props.accessibilityRole).toBeUndefined();

    expect(screen.getByText('Sem bônus nesta questão')).toBeOnTheScreen();

    await answer(right);
    expect(screen.getByText('Acertou! +10 pontos')).toBeOnTheScreen(); // sem os 5 de rapidez
    expect(screen.queryByText('+5 rápido')).toBeNull();

    await act(async () => services.sender.flush());
    expect(services.queue.getState().queue.items).toHaveLength(0); // online, já foi enviada
    const stored = [...getMock().db.answers.values()].find((a) => a.request.questionId === q1.id);
    expect(stored?.request).toMatchObject({ leftAppDuringQuestion: true });
    expect(stored?.response.points).toMatchObject({ speedBonus: 0, total: 10 });
  });
});

describe('Carregando o bloco (R13)', () => {
  it('mostra o skeleton da questão, não spinner, e depois a questão', async () => {
    const release = holdApiReads();
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="Block"
            component={BlockScreen}
            initialParams={{ afterBlockId: null }}
          />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    expectSkeletonNotSpinner('block-skeleton');
    release();
    const block = getMock().data.blocks.find((b) => b.index === 1)!;
    expect(await screen.findByText(block.questions[0].statement)).toBeOnTheScreen();
    expect(screen.queryByTestId('block-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});

describe('Baú e pergaminho abrindo (Carta, S07, F13-T04b)', () => {
  /** O baú de mentira no encaixe: o de verdade é da feature map e só se junta no src/app. */
  function BlockWithChest(props: NativeStackScreenProps<RootStackParams, 'Block'>) {
    return (
      <BlockScreen
        {...props}
        renderOpening={({ blockIndex, total, taken, subjectName, onTake }) =>
          onTake ? (
            <Text accessibilityRole="button" onPress={onTake}>
              {`baú ${blockIndex}: ${taken} de ${total}, ${subjectName}`}
            </Text>
          ) : (
            <Text>{`baú atrás do pergaminho: ${taken} de ${total}`}</Text>
          )
        }
      />
    );
  }

  async function openChest(services: TestServices) {
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="Block"
            component={BlockWithChest}
            initialParams={{ afterBlockId: null }}
          />
          <Stack.Screen name="Result" component={ResultScreen} />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    await screen.findByRole('button', { name: 'baú 1: 0 de 5, Química' });
    return getMock().data.blocks.find((b) => b.index === 1)!;
  }

  it('quando o bloco chega, o chão atrás do baú não escurece em nenhum quadro', async () => {
    const release = holdApiReads('/blocks/next');
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="Block"
            component={BlockWithChest}
            initialParams={{ afterBlockId: null }}
          />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    expectSkeletonNotSpinner('block-skeleton');
    // carregando, o chão escurece abaixo do cabeçalho; daqui em diante só contam os quadros do bloco
    expect(mockDimFrames.at(-1)).toBeDefined();
    mockDimFrames.length = 0;

    release();
    await screen.findByRole('button', { name: 'baú 1: 0 de 5, Química' });
    expect(mockDimFrames.length).toBeGreaterThan(0);
    expect(mockDimFrames.filter((dimFrom) => dimFrom !== undefined)).toEqual([]);
  });

  it('o baú vem antes da questão, e o timer só começa quando o pergaminho abre', async () => {
    let now = NOW;
    const services = createTestServices({ clock: { now: () => now } });
    const block = await openChest(services);
    const q1 = block.questions[0];
    expect(screen.queryByText(q1.statement)).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'baú 1: 0 de 5, Química' }));
    expect(screen.getByLabelText('Abrindo o pergaminho')).toBeOnTheScreen();
    expect(screen.queryByText(q1.statement)).toBeNull();

    now += 20_000; // a animação não gasta o tempo da questão
    await fireEvent.press(screen.getByRole('button', { name: SKIP }));
    expect(screen.getByText(q1.statement)).toBeOnTheScreen();
    expect(
      screen.getByRole('timer', { name: `Faltam ${q1.timeLimitSec} segundos` }),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText('Abrindo o pergaminho')).toBeNull();
  });

  it('o próximo pergaminho desenrola com o baú atrás, e o timer dele também espera', async () => {
    let now = NOW;
    const services = createTestServices({ clock: { now: () => now } });
    const block = await openChest(services);
    await fireEvent.press(screen.getByRole('button', { name: 'baú 1: 0 de 5, Química' }));
    await fireEvent.press(screen.getByRole('button', { name: SKIP }));
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await answer(right);

    await fireEvent.press(screen.getByRole('button', { name: NEXT }));
    const q2 = block.questions[1];
    expect(screen.getByLabelText('Abrindo o pergaminho')).toBeOnTheScreen();
    expect(screen.getByText('baú atrás do pergaminho: 1 de 5')).toBeOnTheScreen();
    expect(screen.queryByText(q2.statement)).toBeNull();

    now += 20_000;
    await fireEvent.press(screen.getByRole('button', { name: SKIP }));
    expect(screen.getByText(q2.statement)).toBeOnTheScreen();
    expect(screen.getByText('PERGAMINHO 2 DE 5')).toBeOnTheScreen();
    expect(
      screen.getByRole('timer', { name: `Faltam ${q2.timeLimitSec} segundos` }),
    ).toBeOnTheScreen();
  });
});
