import type { Network } from '@/lib/network';
import type { QueueStore } from '@/store/queue';

export type WaitOutcome = 'confirmed' | 'offline' | 'stopped';

/**
 * A dica só existe para resposta que o servidor já gravou. Se a resposta ainda está na fila,
 * espera ela sair; se a rede cai antes (ou o aluno para), desiste sem chamar o servidor.
 */
export function awaitConfirmed(
  queue: QueueStore,
  network: Network,
  answerId: string,
  signal: AbortSignal,
): Promise<WaitOutcome> {
  const pending = () => queue.getState().queue.items.some((i) => i.answer.answerId === answerId);
  return new Promise((resolve) => {
    const cleanups: (() => void)[] = [];
    const finish = (outcome: WaitOutcome) => {
      cleanups.forEach((cleanup) => cleanup());
      resolve(outcome);
    };
    const check = () => {
      if (signal.aborted) finish('stopped');
      else if (!network.isOnline()) finish('offline');
      else if (!pending()) finish('confirmed');
    };
    cleanups.push(queue.subscribe(check), network.subscribe(check));
    const onAbort = () => finish('stopped');
    signal.addEventListener('abort', onAbort);
    cleanups.push(() => signal.removeEventListener('abort', onAbort));
    check();
  });
}
