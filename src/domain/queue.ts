import type { AnswerRequest } from './schemas';

export type QueuedAnswer = {
  answer: AnswerRequest;
  attempts: number;
  nextAttemptAt: number | null; // ms do relógio injetado; null = pode enviar já
};

export type QueueState = { items: readonly QueuedAnswer[] };

export type QueueAction =
  | { type: 'enqueued'; answer: AnswerRequest }
  | { type: 'confirmed'; answerId: string } // o servidor gravou (ou devolveu replayed)
  | { type: 'dropped'; answerId: string } // 422 ou 409: sai e vai para o reportError
  | { type: 'failed'; answerId: string; now: number }; // sem rede ou 500: tenta de novo

export const emptyQueue: QueueState = { items: [] };

/** Espera antes da próxima tentativa: 1 s, 2 s, 4 s... até 30 s. */
export const nextRetryDelayMs = (attempt: number): number => Math.min(30_000, 1_000 * 2 ** attempt);

const without = (state: QueueState, answerId: string): QueueState => ({
  items: state.items.filter((item) => item.answer.answerId !== answerId),
});

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case 'enqueued':
      if (state.items.some((item) => item.answer.answerId === action.answer.answerId)) return state;
      return {
        items: [...state.items, { answer: action.answer, attempts: 0, nextAttemptAt: null }],
      };
    case 'confirmed':
    case 'dropped':
      return without(state, action.answerId);
    case 'failed':
      return {
        items: state.items.map((item) =>
          item.answer.answerId === action.answerId
            ? {
                ...item,
                attempts: item.attempts + 1,
                nextAttemptAt: action.now + nextRetryDelayMs(item.attempts),
              }
            : item,
        ),
      };
  }
}

/** Um envio por vez, sempre o primeiro da fila, depois de acabar a espera do retry. */
export function nextToSend(state: QueueState, now: number): AnswerRequest | null {
  const head = state.items[0];
  if (!head) return null;
  return head.nextAttemptAt === null || head.nextAttemptAt <= now ? head.answer : null;
}

/** O que o servidor disse de cada envio: gravou (ou replayed) ou recusou (409 ou 422). */
export type SendOutcome = 'confirmed' | 'dropped';

/** Em que pé está a resposta, para o aviso abaixo do acerto. */
export type Delivery = 'queued' | 'saving' | 'saved' | 'rejected';

/**
 * Vale o servidor: só diz confirmado quando ele confirmou. Recusada vira aviso próprio; sem notícia
 * do servidor, segue como salvando.
 */
export function deliveryOf(input: {
  inQueue: boolean;
  online: boolean;
  outcome?: SendOutcome;
}): Delivery {
  if (input.inQueue) return input.online ? 'saving' : 'queued';
  if (input.outcome === 'confirmed') return 'saved';
  if (input.outcome === 'dropped') return 'rejected';
  return 'saving';
}

/** Em que pé estão as respostas de um bloco inteiro, para a linha do servidor no resultado (S10). */
export type BlockDelivery = { state: 'sending' | 'confirmed' | 'rejected'; rejected: number };

/**
 * Vale o servidor: o bloco só está confirmado quando ele confirmou cada resposta. Uma recusada
 * (409 ou 422) também sai da fila, então ela vira aviso próprio e nunca "confirmado"; alguma
 * ainda na fila ou sem notícia do servidor segue como enviando.
 */
export function blockDeliveryOf(input: {
  answerIds: readonly string[];
  queued: readonly string[];
  outcomes: Readonly<Record<string, SendOutcome | undefined>>;
}): BlockDelivery {
  const { answerIds, queued, outcomes } = input;
  const rejected = answerIds.filter((id) => outcomes[id] === 'dropped').length;
  if (answerIds.some((id) => queued.includes(id))) return { state: 'sending', rejected };
  if (rejected > 0) return { state: 'rejected', rejected };
  const allConfirmed =
    answerIds.length > 0 && answerIds.every((id) => outcomes[id] === 'confirmed');
  return { state: allConfirmed ? 'confirmed' : 'sending', rejected: 0 };
}
