import { ApiError, type HttpClient } from '@/api/httpClient';
import { nextToSend } from '@/domain/queue';
import { AnswerResponse } from '@/domain/schemas';
import type { Clock, SetTimer } from '@/lib/clock';
import type { Reporter } from '@/lib/reporter';

import type { QueueStore } from './queue';

export type QueueSenderDeps = {
  queue: QueueStore;
  http: HttpClient;
  clock: Clock;
  reporter: Reporter;
  setTimer: SetTimer;
  onAnswer?: (response: AnswerResponse) => void; // conquistas e streak que o servidor mandou
  onDrained?: () => void; // a fila esvaziou depois de enviar: o app atualiza me, ranking e missões
};

/**
 * Envia a fila em ordem, uma resposta por vez. Chamado quando a resposta entra, quando a rede
 * volta, quando o app volta para a frente e quando acaba a espera do retry.
 */
export function createQueueSender(deps: QueueSenderDeps) {
  let running: Promise<void> | null = null;
  let cancelTimer: (() => void) | null = null;
  let sentSinceDrained = false; // fila que já estava vazia não muda nada no servidor

  function scheduleRetry() {
    const head = deps.queue.getState().queue.items[0];
    if (!head?.nextAttemptAt) return;
    cancelTimer?.();
    const wait = Math.max(head.nextAttemptAt - deps.clock.now(), 0);
    cancelTimer = deps.setTimer(() => {
      cancelTimer = null;
      void flush();
    }, wait);
  }

  async function run(): Promise<void> {
    for (;;) {
      const state = deps.queue.getState();
      const answer = nextToSend(state.queue, deps.clock.now());
      if (!answer) {
        if (state.queue.items.length > 0) scheduleRetry();
        else if (sentSinceDrained) {
          sentSinceDrained = false;
          deps.onDrained?.();
        }
        return;
      }
      try {
        const response = await deps.http.request({
          method: 'POST',
          path: '/answers',
          body: answer,
          schema: AnswerResponse,
        });
        state.confirm(answer.answerId, response.totals);
        sentSinceDrained = true;
        deps.onAnswer?.(response);
      } catch (error) {
        if (error instanceof ApiError && error.code === 'SESSION_EXPIRED') return; // fila fica salva
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          // 422 ou 409: tentar de novo não resolve; sai da fila e vira relatório
          deps.reporter.report(error, { where: 'queue', answerId: answer.answerId });
          state.drop(answer.answerId);
          sentSinceDrained = true;
          continue;
        }
        // sem rede ou 500: fica no lugar e tenta depois (1 s, 2 s, 4 s... até 30 s)
        state.fail(answer.answerId, deps.clock.now());
        if (!(error instanceof ApiError)) deps.reporter.report(error, { where: 'queue' });
        scheduleRetry();
        return;
      }
    }
  }

  function flush(): Promise<void> {
    running ??= run().finally(() => {
      running = null;
    });
    return running;
  }

  return { flush };
}

export type QueueSender = ReturnType<typeof createQueueSender>;
