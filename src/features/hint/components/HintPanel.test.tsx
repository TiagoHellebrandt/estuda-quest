import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import type { HintOutcome, HintSource, HintStreamOptions } from '@/api/hintStream';
import { ME_KEY } from '@/api/me';
import { texts } from '@/content/pt-BR';
import type { HintRequest } from '@/domain/schemas';

import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_PREMIUM_EMAIL } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { HintPanel } from './HintPanel';

const REQUEST: HintRequest = {
  questionId: 'q-1',
  alternativeId: 'q-1-b',
  answerId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000001',
};
const QUOTA = { used: 1, limit: 3, resetsAt: '2026-12-13T03:00:00.000Z' };
const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const HINT_BUTTON = 'Ver uma dica para esta questão';
const PLAN_BUTTON = 'Ver o Plano';

/** Fonte de dica controlada pelo teste: manda pedaços e decide o fim. */
function fakeSource() {
  const calls: { req: HintRequest; options: HintStreamOptions }[] = [];
  let finish: (outcome: HintOutcome) => void = () => undefined;
  const source: HintSource = {
    stream: (req, options = {}) =>
      new Promise<HintOutcome>((resolve) => {
        calls.push({ req, options });
        finish = resolve;
        options.signal?.addEventListener('abort', () => resolve({ kind: 'stopped' }));
      }),
  };
  const last = () => calls[calls.length - 1];
  return {
    source,
    calls,
    text: (text: string) => act(async () => last().options.onText?.(text)),
    end: (outcome: HintOutcome) => act(async () => finish(outcome)),
  };
}

async function open(fake: ReturnType<typeof fakeSource>) {
  const services = { ...createTestServices(), hints: fake.source };
  await renderWithServices(<HintPanel request={REQUEST} onOpenPlan={jest.fn()} />, services);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver uma dica para esta questão' }));
}

describe('Dica dentro da questão (S08)', () => {
  it('o texto chega aos pedaços com o botão Parar e fica inteiro no fim', async () => {
    const fake = fakeSource();
    await open(fake);
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0].req).toEqual(REQUEST);
    expect(screen.queryByRole('button', { name: 'Ver uma dica para esta questão' })).toBeNull();

    await fake.text('Um subnível p tem ');
    expect(screen.getByText('Um subnível p tem')).toBeOnTheScreen();
    expect(screen.getByText('Escrevendo…')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Parar a dica' })).toBeOnTheScreen();

    const full = 'Um subnível p tem 3 orbitais, e cada orbital comporta 2 elétrons.';
    await fake.text(full);
    await fake.end({ kind: 'done', hintId: 'h-1', quota: QUOTA, text: full });
    expect(screen.getByText(full)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
    expect(screen.queryByText('Escrevendo…')).toBeNull();
  });

  it('Parar cancela o pedido e não deixa a dica pela metade', async () => {
    const fake = fakeSource();
    await open(fake);
    await fake.text('Um subnível p tem ');

    await fireEvent.press(screen.getByRole('button', { name: 'Parar a dica' }));
    expect(fake.calls[0].options.signal?.aborted).toBe(true);
    expect(screen.queryByText('Um subnível p tem')).toBeNull();
    expect(screen.getByText('Você parou a dica.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
  });

  it('quando a dica falha, o texto parcial dá lugar à dica padrão', async () => {
    const fake = fakeSource();
    await open(fake);
    await fake.text('Um subnível p tem ');

    await fake.end({ kind: 'fallback', reason: 'brokenJson' });
    expect(screen.queryByText('Um subnível p tem')).toBeNull();
    expect(screen.getByText(texts.hint.fallback)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
  });
});

/** Painel com o aluno logado: a cota vem do GET /me do mock; a dica vem da fonte falsa. */
async function openAs(email: string, used: number) {
  getMock().db.findUserByEmail(email)!.hintsUsed.set('2026-12-12', used);
  const fake = fakeSource();
  const services = { ...createTestServices(), hints: fake.source };
  await services.auth.login(email, DEMO_PASSWORD);
  const onOpenPlan = jest.fn();
  await renderWithServices(<HintPanel request={REQUEST} onOpenPlan={onOpenPlan} />, services);
  return { fake, onOpenPlan, services };
}

const serverUses = (used: number) =>
  getMock().db.findUserByEmail(DEMO_EMAIL)!.hintsUsed.set('2026-12-12', used);

describe('Contador e limite de dicas (R08)', () => {
  beforeEach(() => resetMock({ seed: 2026, now: NOW, faults: 'off' }));

  it('o Freemium vê quantas dicas já usou hoje', async () => {
    await openAs(DEMO_EMAIL, 1);
    expect(await screen.findByText('1 de 3 dicas hoje')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: HINT_BUTTON })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: PLAN_BUTTON })).toBeNull();
  });

  it('sem cota, o botão da dica some e o caminho leva ao Plano', async () => {
    const { onOpenPlan } = await openAs(DEMO_EMAIL, 3);
    expect(await screen.findByText('3 de 3 dicas hoje')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: PLAN_BUTTON }));
    expect(onOpenPlan).toHaveBeenCalledTimes(1);
  });

  it('o contador sobe no começo da dica, antes de o texto terminar', async () => {
    const { fake } = await openAs(DEMO_EMAIL, 0);
    await screen.findByText('0 de 3 dicas hoje');
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));
    serverUses(1); // o servidor conta no start
    await act(async () => fake.calls[0].options.onQuota?.(QUOTA));
    expect(await screen.findByText('1 de 3 dicas hoje')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Parar a dica' })).toBeOnTheScreen();
  });

  it('dica devolvida pelo servidor não fica contada na tela', async () => {
    const { fake } = await openAs(DEMO_EMAIL, 0);
    await screen.findByText('0 de 3 dicas hoje');
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));
    await act(async () => fake.calls[0].options.onQuota?.(QUOTA));
    await screen.findByText('1 de 3 dicas hoje');

    await fake.end({ kind: 'fallback', reason: 'brokenJson' }); // o servidor segue em 0
    expect(await screen.findByText('0 de 3 dicas hoje')).toBeOnTheScreen();
  });

  it('o 429 mostra o limite com o caminho para o Plano, não a dica padrão', async () => {
    const { fake } = await openAs(DEMO_EMAIL, 0);
    await screen.findByText('0 de 3 dicas hoje');
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));
    serverUses(3); // as 3 foram usadas em outro aparelho
    await fake.end({ kind: 'fallback', reason: 'rejected', code: 'HINT_LIMIT_REACHED' });

    expect(screen.getByText('Você já usou as dicas de hoje.')).toBeOnTheScreen();
    expect(await screen.findByText('3 de 3 dicas hoje')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: PLAN_BUTTON })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();
    expect(screen.queryByText(texts.hint.fallback)).toBeNull();
  });

  it('o Premium não tem contador nem limite', async () => {
    const { services } = await openAs(DEMO_PREMIUM_EMAIL, 9);
    // o GET /me respondeu: daqui em diante o painel já sabe que é Premium
    await waitFor(() => expect(services.queryClient.getQueryState(ME_KEY)?.status).toBe('success'));
    expect(screen.queryByText(/dicas hoje/)).toBeNull();
    expect(screen.getByRole('button', { name: HINT_BUTTON })).toBeOnTheScreen();
  });
});

let current: TestServices | null = null;

/** Painel do Freemium com 1 de 3 usadas e os serviços à mão (rede e fila). */
async function openWithServices() {
  getMock().db.findUserByEmail(DEMO_EMAIL)!.hintsUsed.set('2026-12-12', 1);
  const fake = fakeSource();
  const services = { ...createTestServices(), hints: fake.source };
  current = services;
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(<HintPanel request={REQUEST} onOpenPlan={jest.fn()} />, services);
  await screen.findByText('1 de 3 dicas hoje');
  return { fake, services };
}

const queued = (services: TestServices) =>
  services.queue.getState().enqueue(
    {
      answerId: REQUEST.answerId,
      blockId: 'b-1',
      questionId: REQUEST.questionId,
      alternativeId: REQUEST.alternativeId,
      elapsedMs: 12_000,
      answeredAtClient: '2026-12-12T15:00:00.000Z',
      leftAppDuringQuestion: false,
    },
    10,
  );

describe('Dica offline e resposta ainda na fila (R06, R08)', () => {
  beforeEach(() => resetMock({ seed: 2026, now: NOW, faults: 'off' }));
  // a rede dos serviços também liga o onlineManager do TanStack, que é global: volta ao normal
  afterEach(async () => {
    await act(() => current?.network.set(true));
  });

  it('offline, a dica padrão aparece na hora e não gasta cota', async () => {
    const { fake, services } = await openWithServices();
    await act(() => services.network.set(false));

    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));

    expect(fake.calls).toHaveLength(0); // nem pede ao servidor
    expect(screen.getByText(texts.hint.fallback)).toBeOnTheScreen();
    expect(screen.getByText('1 de 3 dicas hoje')).toBeOnTheScreen();
    expect(getMock().db.findUserByEmail(DEMO_EMAIL)!.hintsUsed.get('2026-12-12')).toBe(1);
  });

  it('online, com a resposta ainda na fila, a dica espera ela ser confirmada', async () => {
    const { fake, services } = await openWithServices();
    await act(() => queued(services));

    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));
    expect(fake.calls).toHaveLength(0);
    expect(screen.getByText('Esperando a sua resposta chegar…')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Parar a dica' })).toBeOnTheScreen();

    await act(() =>
      services.queue
        .getState()
        .confirm(REQUEST.answerId, { totalPoints: 10, weekPoints: 10, questionsAnswered: 1 }),
    );
    await waitFor(() => expect(fake.calls).toHaveLength(1));
    expect(fake.calls[0].req).toEqual(REQUEST);
  });

  it('resposta descartada pela fila (4xx) também libera o pedido; o erro do servidor vira a dica padrão', async () => {
    const { fake, services } = await openWithServices();
    await act(() => queued(services));
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));

    await act(() => services.queue.getState().drop(REQUEST.answerId));
    await waitFor(() => expect(fake.calls).toHaveLength(1));
    await fake.end({ kind: 'fallback', reason: 'rejected', code: 'ANSWER_NOT_FOUND' });
    expect(screen.getByText(texts.hint.fallback)).toBeOnTheScreen();
  });

  it('se a rede cai durante a espera, entra a dica padrão sem pedir ao servidor', async () => {
    const { fake, services } = await openWithServices();
    await act(() => queued(services));
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));

    await act(() => services.network.set(false));

    expect(await screen.findByText(texts.hint.fallback)).toBeOnTheScreen();
    expect(fake.calls).toHaveLength(0);
    expect(screen.getByText('1 de 3 dicas hoje')).toBeOnTheScreen();
  });

  it('Parar durante a espera cancela, e a confirmação depois não pede a dica', async () => {
    const { fake, services } = await openWithServices();
    await act(() => queued(services));
    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));

    await fireEvent.press(screen.getByRole('button', { name: 'Parar a dica' }));
    expect(screen.getByText('Você parou a dica.')).toBeOnTheScreen();
    await act(() =>
      services.queue
        .getState()
        .confirm(REQUEST.answerId, { totalPoints: 10, weekPoints: 10, questionsAnswered: 1 }),
    );
    await act(async () => {}); // deixa a fila de promises andar
    expect(fake.calls).toHaveLength(0);
  });
});
