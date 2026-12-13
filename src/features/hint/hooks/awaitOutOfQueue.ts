import type { Network } from '@/lib/network';
import type { QueueStore } from '@/store/queue';

/** `outOfQueue`: o servidor gravou a resposta ou a fila a descartou (4xx); quem decide é o servidor. */
export type WaitOutcome = 'outOfQueue' | 'offline' | 'stopped';

/** A resposta ainda está na fila, esperando o servidor gravar. */
export const isQueued = (queue: QueueStore, answerId: string) =>
  queue.getState().queue.items.some((i) => i.answer.answerId === answerId);

/**
 * A dica só existe para resposta que o servidor já gravou. Se a resposta ainda está na fila,
 * espera ela sair; se a rede cai antes (ou o aluno para), desiste sem chamar o servidor. Resposta
 * descartada pela fila também sai: a dica é pedida e o erro do servidor vira a dica padrão.
 */
export function awaitOutOfQueue(
  queue: QueueStore,
  network: Network,
  answerId: string,
  signal: AbortSignal,
): Promise<WaitOutcome> {
  return new Promise((resolve) => {
    const cleanups: (() => void)[] = [];
    const finish = (outcome: WaitOutcome) => {
      cleanups.forEach((cleanup) => cleanup());
      resolve(outcome);
    };
    const check = () => {
      if (signal.aborted) finish('stopped');
      else if (!network.isOnline()) finish('offline');
      else if (!isQueued(queue, answerId)) finish('outOfQueue');
    };
    cleanups.push(queue.subscribe(check), network.subscribe(check));
    const onAbort = () => finish('stopped');
    signal.addEventListener('abort', onAbort);
    cleanups.push(() => signal.removeEventListener('abort', onAbort));
    check();
  });
}
