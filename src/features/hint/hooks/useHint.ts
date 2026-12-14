import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { ME_KEY } from '@/api/me';
import type { HintQuota, HintRequest, MeResponse } from '@/domain/schemas';
import { useServices } from '@/lib/services';

import { awaitOutOfQueue, isQueued } from './awaitOutOfQueue';

/** Por que entrou a dica padrão: sem internet ou a IA falhou (erro, atraso, texto quebrado). */
export type FallbackReason = 'offline' | 'failed';

/**
 * O que a tela mostra da dica. `fallback` = a dica padrão; `stopped` = o aluno tocou em Parar
 * (`counted`: o pedido já tinha chegado ao servidor, que conta a dica no começo).
 */
export type HintView =
  | { status: 'idle' }
  | { status: 'waiting' } // a resposta ainda está na fila: a dica espera o servidor confirmar
  | { status: 'streaming'; text: string }
  | { status: 'done'; text: string }
  | { status: 'fallback'; reason: FallbackReason }
  | { status: 'limit' } // 429: a cota do dia acabou
  | { status: 'stopped'; counted: boolean };

/**
 * Pede a dica pela porta HintSource e acompanha o texto em streaming (S08). Parar cancela o pedido
 * e tira o texto parcial da tela. Sem cota (429) vira `limit`; as outras falhas, a dica padrão.
 * A cota do start já atualiza o contador e, no fim, o GET /me confirma (o servidor pode devolver).
 * Offline entra a dica padrão, sem chamar o servidor nem gastar cota; com a resposta ainda na
 * fila, a dica espera a confirmação (R06, R08).
 */
export function useHint(request: HintRequest) {
  const { hints, queue, network } = useServices();
  const queryClient = useQueryClient();
  const [view, setView] = useState<HintView>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);

  // Sair da questão (ou da tela) no meio da dica solta o pedido.
  useEffect(() => () => controllerRef.current?.abort(), []);

  const showQuota = (hintQuota: HintQuota) =>
    queryClient.setQueryData<MeResponse>(ME_KEY, (me) => me && { ...me, hintQuota });

  const ask = async () => {
    // Um pedido por questão, também depois da dica padrão offline: quando a rede volta, o aluno
    // não pede de novo na mesma questão.
    if (controllerRef.current) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    if (!network.isOnline()) return setView({ status: 'fallback', reason: 'offline' });
    // só mostra a espera se a resposta ainda está na fila: confirmada, vai direto ao texto
    if (isQueued(queue, request.answerId)) setView({ status: 'waiting' });
    const wait = await awaitOutOfQueue(queue, network, request.answerId, controller.signal);
    if (wait === 'stopped') return;
    if (wait === 'offline') return setView({ status: 'fallback', reason: 'offline' });
    setView({ status: 'streaming', text: '' });
    const outcome = await hints.stream(request, {
      signal: controller.signal,
      onText: (text) => {
        if (!controller.signal.aborted) setView({ status: 'streaming', text });
      },
      onQuota: showQuota,
    });
    void queryClient.invalidateQueries({ queryKey: ME_KEY });
    if (outcome.kind === 'done') setView({ status: 'done', text: outcome.text });
    else if (outcome.kind === 'stopped') setView({ status: 'stopped', counted: true });
    else if (outcome.code === 'HINT_LIMIT_REACHED') setView({ status: 'limit' });
    else setView({ status: 'fallback', reason: 'failed' });
  };

  const stop = () => {
    controllerRef.current?.abort();
    // na hora, sem esperar a porta: nada pela metade. Na espera da fila o pedido nem saiu.
    setView((v) => ({ status: 'stopped', counted: v.status !== 'waiting' }));
  };

  return { view, ask: () => void ask(), stop };
}
