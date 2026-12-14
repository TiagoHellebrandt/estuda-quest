import {
  blockDeliveryOf,
  deliveryOf,
  emptyQueue,
  nextRetryDelayMs,
  nextToSend,
  queueReducer,
  type QueueState,
} from './queue';
import type { AnswerRequest } from './schemas';

const answer = (n: number): AnswerRequest => ({
  answerId: `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`,
  blockId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000002',
  questionId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000101',
  alternativeId: 'q1-B',
  elapsedMs: 12_000,
  answeredAtClient: '2026-12-12T15:00:00Z',
  leftAppDuringQuestion: false,
});
const ids = (s: QueueState) => s.items.map((i) => i.answer.answerId.slice(-1));
const enqueue = (s: QueueState, n: number) =>
  queueReducer(s, { type: 'enqueued', answer: answer(n) });

describe('queueReducer', () => {
  it('mantém a ordem de chegada', () => {
    const s = [1, 2, 3].reduce(enqueue, emptyQueue);
    expect(ids(s)).toEqual(['1', '2', '3']);
  });

  it('o mesmo answerId não entra duas vezes', () => {
    const s = [1, 1].reduce(enqueue, emptyQueue);
    expect(s.items).toHaveLength(1);
  });

  it('a resposta sai ao ser confirmada e as outras seguem na ordem', () => {
    const s = [1, 2, 3].reduce(enqueue, emptyQueue);
    const after = queueReducer(s, { type: 'confirmed', answerId: answer(1).answerId });
    expect(ids(after)).toEqual(['2', '3']);
  });

  it('422 ou 409 tiram a resposta da fila', () => {
    const s = [1, 2].reduce(enqueue, emptyQueue);
    expect(ids(queueReducer(s, { type: 'dropped', answerId: answer(2).answerId }))).toEqual(['1']);
  });

  it('falha mantém a resposta no lugar e agenda a próxima tentativa', () => {
    const s = [1, 2].reduce(enqueue, emptyQueue);
    const failed = queueReducer(s, { type: 'failed', answerId: answer(1).answerId, now: 10_000 });
    expect(ids(failed)).toEqual(['1', '2']);
    expect(failed.items[0]).toMatchObject({ attempts: 1, nextAttemptAt: 11_000 });
    const twice = queueReducer(failed, {
      type: 'failed',
      answerId: answer(1).answerId,
      now: 11_000,
    });
    expect(twice.items[0]).toMatchObject({ attempts: 2, nextAttemptAt: 13_000 });
  });
});

describe('nextToSend', () => {
  it('envia um por vez, sempre o primeiro da fila', () => {
    const s = [1, 2].reduce(enqueue, emptyQueue);
    expect(nextToSend(s, 0)?.answerId).toBe(answer(1).answerId);
  });

  it('espera o fim do retry do primeiro, sem passar o segundo na frente', () => {
    const s = queueReducer([1, 2].reduce(enqueue, emptyQueue), {
      type: 'failed',
      answerId: answer(1).answerId,
      now: 10_000,
    });
    expect(nextToSend(s, 10_500)).toBeNull();
    expect(nextToSend(s, 11_000)?.answerId).toBe(answer(1).answerId);
  });

  it('fila vazia não envia nada', () => {
    expect(nextToSend(emptyQueue, 0)).toBeNull();
  });
});

describe('nextRetryDelayMs', () => {
  it('espera 1, 2, 4 s e dobra até 30 s', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 10].map(nextRetryDelayMs)).toEqual([
      1_000, 2_000, 4_000, 8_000, 16_000, 30_000, 30_000, 30_000,
    ]);
  });
});

describe('deliveryOf', () => {
  it('na fila: salvando com rede, na fila sem rede', () => {
    expect(deliveryOf({ inQueue: true, online: true })).toBe('saving');
    expect(deliveryOf({ inQueue: true, online: false })).toBe('queued');
  });

  it('fora da fila e confirmada pelo servidor: confirmado', () => {
    expect(deliveryOf({ inQueue: false, online: true, outcome: 'confirmed' })).toBe('saved');
  });

  it('fora da fila porque o servidor recusou (409 ou 422): nunca confirmado', () => {
    expect(deliveryOf({ inQueue: false, online: true, outcome: 'dropped' })).toBe('rejected');
  });

  it('fora da fila sem notícia do servidor: não diz confirmado', () => {
    expect(deliveryOf({ inQueue: false, online: true })).not.toBe('saved');
  });
});

describe('blockDeliveryOf (resultado do bloco, S10)', () => {
  const ids = ['a1', 'a2', 'a3'];

  it('todas confirmadas pelo servidor: confirmado', () => {
    const outcomes = { a1: 'confirmed', a2: 'confirmed', a3: 'confirmed' } as const;
    expect(blockDeliveryOf({ answerIds: ids, queued: [], outcomes })).toEqual({
      state: 'confirmed',
      rejected: 0,
    });
  });

  it('alguma ainda na fila: enviando, mesmo com as outras confirmadas', () => {
    const outcomes = { a1: 'confirmed', a2: 'confirmed' } as const;
    expect(blockDeliveryOf({ answerIds: ids, queued: ['a3'], outcomes })).toEqual({
      state: 'sending',
      rejected: 0,
    });
  });

  it('alguma recusada (409 ou 422): recusado, com quantas, nunca confirmado', () => {
    const outcomes = { a1: 'confirmed', a2: 'dropped', a3: 'dropped' } as const;
    expect(blockDeliveryOf({ answerIds: ids, queued: [], outcomes })).toEqual({
      state: 'rejected',
      rejected: 2,
    });
  });

  it('fora da fila sem notícia do servidor: enviando, não confirmado', () => {
    expect(blockDeliveryOf({ answerIds: ids, queued: [], outcomes: { a1: 'confirmed' } })).toEqual({
      state: 'sending',
      rejected: 0,
    });
  });

  it('bloco sem resposta: nada a confirmar, segue enviando', () => {
    expect(blockDeliveryOf({ answerIds: [], queued: [], outcomes: {} }).state).toBe('sending');
  });
});
