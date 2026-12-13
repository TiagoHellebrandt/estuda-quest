import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { ME_KEY } from '@/api/me';
import type { HintQuota, HintRequest, MeResponse } from '@/domain/schemas';
import { useServices } from '@/lib/services';

/** O que a tela mostra da dica. `fallback` = a dica padrão; `stopped` = o aluno tocou em Parar. */
export type HintView =
  | { status: 'idle' }
  | { status: 'streaming'; text: string }
  | { status: 'done'; text: string }
  | { status: 'fallback' }
  | { status: 'limit' } // 429: a cota do dia acabou
  | { status: 'stopped' };

/**
 * Pede a dica pela porta HintSource e acompanha o texto em streaming (S08). Parar cancela o pedido
 * e tira o texto parcial da tela. Sem cota (429) vira `limit`; as outras falhas, a dica padrão.
 * A cota do start já atualiza o contador e, no fim, o GET /me confirma (o servidor pode devolver).
 */
export function useHint(request: HintRequest) {
  const { hints } = useServices();
  const queryClient = useQueryClient();
  const [view, setView] = useState<HintView>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);

  // Sair da questão (ou da tela) no meio da dica solta o pedido.
  useEffect(() => () => controllerRef.current?.abort(), []);

  const showQuota = (hintQuota: HintQuota) =>
    queryClient.setQueryData<MeResponse>(ME_KEY, (me) => me && { ...me, hintQuota });

  const ask = async () => {
    if (controllerRef.current) return; // um pedido por questão
    const controller = new AbortController();
    controllerRef.current = controller;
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
    else if (outcome.kind === 'stopped') setView({ status: 'stopped' });
    else if (outcome.code === 'HINT_LIMIT_REACHED') setView({ status: 'limit' });
    else setView({ status: 'fallback' });
  };

  const stop = () => {
    controllerRef.current?.abort();
    setView({ status: 'stopped' }); // na hora, sem esperar a porta: nada pela metade
  };

  return { view, ask: () => void ask(), stop };
}
