import { useEffect, useRef, useState } from 'react';

import type { HintRequest } from '@/domain/schemas';
import { useServices } from '@/lib/services';

/** O que a tela mostra da dica. `fallback` = a dica padrão; `stopped` = o aluno tocou em Parar. */
export type HintView =
  | { status: 'idle' }
  | { status: 'streaming'; text: string }
  | { status: 'done'; text: string }
  | { status: 'fallback' }
  | { status: 'stopped' };

/**
 * Pede a dica pela porta HintSource e acompanha o texto em streaming (S08). Parar cancela o pedido
 * e tira o texto parcial da tela; toda falha da porta vira a dica padrão.
 */
export function useHint(request: HintRequest) {
  const { hints } = useServices();
  const [view, setView] = useState<HintView>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);

  // Sair da questão (ou da tela) no meio da dica solta o pedido.
  useEffect(() => () => controllerRef.current?.abort(), []);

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
    });
    if (outcome.kind === 'done') setView({ status: 'done', text: outcome.text });
    else if (outcome.kind === 'stopped') setView({ status: 'stopped' });
    else setView({ status: 'fallback' });
  };

  const stop = () => {
    controllerRef.current?.abort();
    setView({ status: 'stopped' }); // na hora, sem esperar a porta: nada pela metade
  };

  return { view, ask: () => void ask(), stop };
}
