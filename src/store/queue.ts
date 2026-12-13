import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { emptyQueue, queueReducer, type QueueState, type SendOutcome } from '@/domain/queue';
import type { AnswerRequest, Totals } from '@/domain/schemas';
import { addPending, confirmPending, isNewerTotals, type TotalsState } from '@/domain/totals';
import type { KeyValueStorage } from '@/lib/storage';

export const QUEUE_STORAGE_KEY = 'estudaquest.queue';

export type QueueStoreState = {
  queue: QueueState;
  totals: TotalsState;
  /** O resultado de cada envio desta sessão (não vai para o disco): o aviso do acerto lê daqui. */
  outcomes: Readonly<Record<string, SendOutcome>>;
  /** A resposta entra na fila (e no disco) antes de qualquer envio, com os pontos otimistas. */
  enqueue: (answer: AnswerRequest, optimisticPoints: number) => void;
  /** Confirmada: sai da fila e o otimista vira o valor do servidor, numa só atualização. */
  confirm: (answerId: string, totals: Totals) => void;
  /** 422 ou 409: sai da fila e o otimista some. */
  drop: (answerId: string) => void;
  /** Sem rede ou 500: fica, com a próxima tentativa agendada. */
  fail: (answerId: string, now: number) => void;
  /** Totais vindos do servidor por outro caminho (GET /me), se forem mais novos. */
  setConfirmed: (totals: Totals) => void;
  /** O aluno saiu da conta: fila e totais não passam para o próximo. */
  reset: () => void;
};

const ZERO: Totals = { totalPoints: 0, weekPoints: 0, questionsAnswered: 0 };

export const createQueueStore = (storage: KeyValueStorage) =>
  createStore<QueueStoreState>()(
    persist(
      (set) => ({
        queue: emptyQueue,
        totals: { confirmed: ZERO, pending: {} },
        outcomes: {},
        reset: () =>
          set({ queue: emptyQueue, totals: { confirmed: ZERO, pending: {} }, outcomes: {} }),
        enqueue: (answer, points) =>
          set((s) => {
            if (s.queue.items.some((i) => i.answer.answerId === answer.answerId)) return s;
            return {
              queue: queueReducer(s.queue, { type: 'enqueued', answer }),
              totals: addPending(s.totals, answer.answerId, points),
            };
          }),
        confirm: (answerId, totals) =>
          set((s) => ({
            queue: queueReducer(s.queue, { type: 'confirmed', answerId }),
            totals: confirmPending(s.totals, answerId, totals),
            outcomes: { ...s.outcomes, [answerId]: 'confirmed' },
          })),
        drop: (answerId) =>
          set((s) => {
            const { [answerId]: _dropped, ...pending } = s.totals.pending;
            return {
              queue: queueReducer(s.queue, { type: 'dropped', answerId }),
              totals: { ...s.totals, pending },
              outcomes: { ...s.outcomes, [answerId]: 'dropped' },
            };
          }),
        fail: (answerId, now) =>
          set((s) => ({ queue: queueReducer(s.queue, { type: 'failed', answerId, now }) })),
        setConfirmed: (totals) =>
          set((s) =>
            isNewerTotals(totals, s.totals.confirmed)
              ? { totals: { ...s.totals, confirmed: totals } }
              : s,
          ),
      }),
      {
        name: QUEUE_STORAGE_KEY,
        storage: createJSONStorage(() => storage),
        partialize: (s) => ({ queue: s.queue, totals: s.totals }),
        skipHydration: true, // o app reidrata ao abrir, antes de enviar a fila
      },
    ),
  );

export type QueueStore = ReturnType<typeof createQueueStore>;
