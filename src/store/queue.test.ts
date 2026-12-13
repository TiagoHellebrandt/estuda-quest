import type { AnswerRequest } from '@/domain/schemas';
import { createMemoryStorage } from '@/lib/storage';

import { createQueueStore, QUEUE_STORAGE_KEY } from './queue';

const answer = (n: number): AnswerRequest => ({
  answerId: `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`,
  blockId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000002',
  questionId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000101',
  alternativeId: 'q1-B',
  elapsedMs: 12_000,
  answeredAtClient: '2026-12-12T15:00:00.000Z',
  leftAppDuringQuestion: false,
});
const totals = { totalPoints: 100, weekPoints: 40, questionsAnswered: 10 };

describe('fila persistida', () => {
  it('a resposta entra na fila com os pontos otimistas', async () => {
    const store = createQueueStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().setConfirmed(totals);
    store.getState().enqueue(answer(1), 15);
    expect(store.getState().queue.items.map((i) => i.answer.answerId)).toEqual([
      answer(1).answerId,
    ]);
    expect(store.getState().totals.pending).toEqual({ [answer(1).answerId]: 15 });
  });

  it('reabrir o app mantém as respostas, os pendentes e os últimos totais', async () => {
    const storage = createMemoryStorage();
    const first = createQueueStore(storage);
    await first.persist.rehydrate();
    first.getState().setConfirmed(totals);
    first.getState().enqueue(answer(1), 15);
    first.getState().enqueue(answer(2), 0);
    expect(await storage.getItem(QUEUE_STORAGE_KEY)).not.toBeNull();

    const reopened = createQueueStore(storage);
    await reopened.persist.rehydrate();
    const state = reopened.getState();
    expect(state.queue.items.map((i) => i.answer.answerId)).toEqual([
      answer(1).answerId,
      answer(2).answerId,
    ]);
    expect(state.totals.pending).toEqual({ [answer(1).answerId]: 15, [answer(2).answerId]: 0 });
    expect(state.totals.confirmed).toEqual(totals);
  });

  it('confirmar tira da fila e troca o otimista pelo servidor numa só atualização', async () => {
    const store = createQueueStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().setConfirmed(totals);
    store.getState().enqueue(answer(1), 18);
    const updates: number[] = [];
    store.subscribe(() => updates.push(1));
    store
      .getState()
      .confirm(answer(1).answerId, { totalPoints: 112, weekPoints: 52, questionsAnswered: 11 });
    expect(updates).toHaveLength(1);
    expect(store.getState().queue.items).toEqual([]);
    expect(store.getState().totals).toEqual({
      confirmed: { totalPoints: 112, weekPoints: 52, questionsAnswered: 11 },
      pending: {},
    });
  });

  it('o mesmo answerId não entra duas vezes', async () => {
    const store = createQueueStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().enqueue(answer(1), 15);
    store.getState().enqueue(answer(1), 15);
    expect(store.getState().queue.items).toHaveLength(1);
  });

  it('guarda o resultado de cada envio: confirmada ou recusada', async () => {
    const store = createQueueStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().enqueue(answer(1), 15);
    store.getState().enqueue(answer(2), 15);
    store.getState().confirm(answer(1).answerId, totals);
    store.getState().drop(answer(2).answerId);
    expect(store.getState().outcomes).toEqual({
      [answer(1).answerId]: 'confirmed',
      [answer(2).answerId]: 'dropped',
    });
  });
});
