import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { TIMED_OUT_ALTERNATIVE_ID } from '@/domain/blockRun';
import type { RootStackParams } from '@/lib/navigation';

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
import { BlockScreen } from './BlockScreen';
import { ResultScreen } from './ResultScreen';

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

const option = (label: string, text: string) =>
  screen.getByRole('button', { name: `Alternativa ${label}: ${text}` });

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('Questão (S07)', () => {
  it('mostra a questão 1 de 5 com o timer pela dificuldade', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q = block.questions[0];
    expect(screen.getByText('Questão 1 de 5')).toBeOnTheScreen();
    expect(
      screen.getByRole('timer', { name: `Tempo restante: ${q.timeLimitSec} segundos` }),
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
    await fireEvent.press(option(right.label, right.text));
    expect(screen.getByText('Você acertou!')).toBeOnTheScreen();
    expect(screen.getByLabelText('15 pontos')).toBeOnTheScreen();

    const wrongOther = q1.alternatives.find((a) => a.id !== q1.correctAlternativeId)!;
    await fireEvent.press(option(wrongOther.label, wrongOther.text)); // segundo toque não conta
    const items = services.queue.getState().queue.items;
    expect(items).toHaveLength(1);
    expect(items[0].answer).toMatchObject({
      questionId: q1.id,
      alternativeId: right.id,
      blockId: block.id,
    });
    expect(items[0].answer.answerId).toMatch(UUID_V4);

    await fireEvent.press(screen.getByRole('button', { name: 'Próxima questão' }));
    const q2 = block.questions[1];
    expect(screen.getByText(q2.statement)).toBeOnTheScreen();
    expect(screen.getByText('Questão 2 de 5')).toBeOnTheScreen();
    const right2 = q2.alternatives.find((a) => a.id === q2.correctAlternativeId)!;
    const wrong2 = q2.alternatives.find((a) => a.id !== q2.correctAlternativeId)!;
    await fireEvent.press(option(wrong2.label, wrong2.text));
    expect(screen.getByText('Não foi dessa vez')).toBeOnTheScreen();
    expect(screen.getByText(`A resposta certa é a ${right2.label}`)).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(2);
  });

  it('o certo ou errado vem com ícone, além do texto', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await fireEvent.press(option(right.label, right.text));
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

    expect(await screen.findByText('Tempo esgotado')).toBeOnTheScreen();
    expect(screen.getByText('Não foi dessa vez')).toBeOnTheScreen();
    expect(screen.getByText(`A resposta certa é a ${right.label}`)).toBeOnTheScreen();
    expect(screen.getByRole('timer', { name: 'Tempo restante: 0 segundos' })).toBeOnTheScreen();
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

    for (const q of block.questions) {
      const right = q.alternatives.find((a) => a.id === q.correctAlternativeId)!;
      await fireEvent.press(option(right.label, right.text));
      await fireEvent.press(screen.getByRole('button', { name: 'Próxima questão' }));
    }

    expect(await screen.findByText('5 de 5 acertos')).toBeOnTheScreen();
    expect(screen.getByLabelText('75 pontos no bloco')).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(5);
  });
});

describe('Troca de bloco na mesma tela', () => {
  it('o bloco novo começa do zero, sem a resposta do anterior', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await fireEvent.press(option(right.label, right.text));
    expect(screen.getByText('Você acertou!')).toBeOnTheScreen();
    const next = getMock().data.blocks.find((b) => b.index === 2)!;
    // o próximo bloco já foi pré-carregado: a troca não passa pelo carregando
    await waitFor(() =>
      expect(services.queryClient.getQueryData(['block', block.id])).toBeDefined(),
    );

    await act(async () => navigationRef.setParams({ afterBlockId: block.id }));

    expect(await screen.findByText(next.questions[0].statement)).toBeOnTheScreen();
    expect(screen.getByText('Questão 1 de 5')).toBeOnTheScreen();
    expect(screen.queryByText('Você acertou!')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Próxima questão' })).toBeNull();
  });
});

describe('Anti-cola (S09)', () => {
  afterEach(() => jest.restoreAllMocks()); // devolve o AppState mesmo se uma asserção falhar

  it('sair do app na questão tira o bônus de rapidez, mostra o aviso neutro e o servidor registra', async () => {
    const listeners: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      listeners.push(listener as (state: AppStateStatus) => void);
      return { remove: () => undefined };
    });
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;

    await act(async () => listeners.forEach((l) => l('background')));
    await act(async () => listeners.forEach((l) => l('active')));
    const notice = screen.getByText(
      'Você saiu do app durante a questão. Ela vale sem o bônus de rapidez.',
    );
    expect(notice).toBeOnTheScreen();
    expect(notice).toHaveProp('accessibilityLiveRegion', 'polite'); // o leitor de tela anuncia

    await fireEvent.press(option(right.label, right.text));
    expect(screen.getByText('Você acertou!')).toBeOnTheScreen();
    expect(screen.getByLabelText('10 pontos')).toBeOnTheScreen(); // sem os 5 de rapidez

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
