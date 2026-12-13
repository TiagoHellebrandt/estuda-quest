import { createAuth } from '@/api/auth';
import { createHttpClient } from '@/api/httpClient';
import { calculatePoints } from '@/domain/points';
import { Block, type AnswerRequest } from '@/domain/schemas';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createMemoryStorage } from '@/lib/storage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { API_URL, getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { createQueueStore } from './queue';
import { createQueueSender } from './queueSender';
import { createSessionStore } from './session';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const uuid = (n: number) => `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`;

async function setup() {
  const clock = {
    t: NOW,
    now() {
      return this.t;
    },
  };
  const timers: number[] = [];
  const session = createSessionStore();
  const reporter = { report: jest.fn() };
  const auth = createAuth({
    secure: createMemorySecureStorage(),
    session,
    onSessionExpired: jest.fn(),
  });
  const http = createHttpClient({
    baseUrl: API_URL,
    fetch: (url, init) => fetch(url, init),
    reporter,
    getAccessToken: () => session.getState().accessToken,
    refreshSession: auth.refreshSession,
  });
  auth.attach(http);
  const queue = createQueueStore(createMemoryStorage());
  await queue.persist.rehydrate();
  const onDrained = jest.fn();
  const sender = createQueueSender({
    queue,
    http,
    clock,
    reporter,
    setTimer: (_fn, ms) => {
      timers.push(ms);
      return () => undefined;
    },
    onDrained,
  });
  await auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  const block = Block.parse(
    await http.request({ method: 'GET', path: '/blocks/next', schema: Block }),
  );
  return { clock, timers, session, reporter, queue, sender, block, onDrained };
}

function answerOf(block: Block, i: number, answerId: string, wrong = false): AnswerRequest {
  const q = block.questions[i];
  return {
    answerId,
    blockId: block.id,
    questionId: q.id,
    alternativeId: wrong
      ? q.alternatives.find((a) => a.id !== q.correctAlternativeId)!.id
      : q.correctAlternativeId,
    elapsedMs: 12_000,
    answeredAtClient: new Date(NOW).toISOString(),
    leftAppDuringQuestion: false,
  };
}
const optimistic = (correct: boolean) =>
  calculatePoints({
    correct,
    elapsedMs: 12_000,
    timeLimitMs: 45_000,
    streakActive: false,
    leftApp: false,
  }).total;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('envio da fila', () => {
  it('envia, confirma e troca o otimista pelo servidor', async () => {
    const { queue, sender, block, onDrained } = await setup();
    queue.getState().enqueue(answerOf(block, 0, uuid(1)), optimistic(true));
    await sender.flush();
    expect(queue.getState().queue.items).toEqual([]);
    expect(queue.getState().totals).toEqual({
      confirmed: { totalPoints: 15, weekPoints: 15, questionsAnswered: 1 },
      pending: {},
    });
    expect(onDrained).toHaveBeenCalledTimes(1);
  });

  it('fila que já estava vazia não chama onDrained: nada mudou no servidor', async () => {
    const { sender, onDrained } = await setup();
    await sender.flush();
    expect(onDrained).not.toHaveBeenCalled();
  });

  it('500 seguido de retry soma uma vez só', async () => {
    const { queue, sender, block, clock, timers } = await setup();
    queue.getState().enqueue(answerOf(block, 0, uuid(1)), optimistic(true));
    getMock().faults.set('answers500', 'on');
    await sender.flush();
    expect(queue.getState().queue.items[0]).toMatchObject({ attempts: 1 });
    expect(timers).toEqual([1_000]);

    getMock().faults.set('answers500', 'off');
    await sender.flush(); // antes da espera acabar, não envia
    expect(queue.getState().queue.items).toHaveLength(1);
    clock.t += 1_000;
    await sender.flush();
    expect(queue.getState().queue.items).toEqual([]);
    expect(queue.getState().totals.confirmed).toEqual({
      totalPoints: 15,
      weekPoints: 15,
      questionsAnswered: 1,
    });
  });

  it('sem rede, a resposta fica e o segundo não passa na frente do primeiro', async () => {
    const { queue, sender, block, clock } = await setup();
    queue.getState().enqueue(answerOf(block, 0, uuid(1)), optimistic(true));
    queue.getState().enqueue(answerOf(block, 1, uuid(2), true), optimistic(false));
    setDeviceOnline(false);
    await sender.flush();
    expect(queue.getState().queue.items.map((i) => i.attempts)).toEqual([1, 0]);
    setDeviceOnline(true);
    clock.t += 1_000;
    await sender.flush();
    expect(queue.getState().queue.items).toEqual([]);
    expect(queue.getState().totals.confirmed.questionsAnswered).toBe(2);
  });

  it('409 (mesmo answerId com outra alternativa) tira da fila e vai para o reporter', async () => {
    const { queue, sender, block, reporter } = await setup();
    queue.getState().enqueue(answerOf(block, 0, uuid(1)), optimistic(true));
    await sender.flush();
    queue.getState().enqueue(answerOf(block, 0, uuid(1), true), optimistic(false));
    queue.getState().enqueue(answerOf(block, 1, uuid(2)), optimistic(true));
    await sender.flush();
    expect(queue.getState().queue.items).toEqual([]);
    expect(queue.getState().totals.pending).toEqual({});
    expect(reporter.report).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'ANSWER_CONFLICT' }),
      expect.anything(),
    );
  });

  it('422 tira da fila e vai para o reporter', async () => {
    const { queue, sender, block, reporter } = await setup();
    queue.getState().enqueue({ ...answerOf(block, 0, uuid(1)), questionId: uuid(999) }, 15);
    await sender.flush();
    expect(queue.getState().queue.items).toEqual([]);
    expect(reporter.report).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'VALIDATION_ERROR' }),
      expect.anything(),
    );
  });

  it('refresh falho manda para o login e a fila continua salva', async () => {
    const { queue, sender, block, session } = await setup();
    queue.getState().enqueue(answerOf(block, 0, uuid(1)), optimistic(true));
    getMock().clock.advance(61 * 60 * 1000);
    getMock().db.refreshTokens.clear();
    await sender.flush();
    expect(session.getState()).toMatchObject({ status: 'signedOut', signOutReason: 'expired' });
    expect(queue.getState().queue.items).toHaveLength(1);
    expect(queue.getState().totals.pending).toEqual({ [uuid(1)]: 15 });
  });
});
