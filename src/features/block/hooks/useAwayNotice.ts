import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { awaySeconds } from '@/domain/away';
import { useServices } from '@/lib/services';

type Notice = { key: string; seconds: number };

/**
 * O aviso neutro de S09 (PerguntaSaiuDoApp): quantos segundos o aluno ficou fora do app na última
 * saída durante a questão da resetKey. Como o useLeftApp, só 'background' conta. O aviso some na
 * questão seguinte ou no X; fechar não devolve o bônus, que é do useLeftApp.
 */
export function useAwayNotice(resetKey: string, watching: boolean) {
  const { clock } = useServices();
  const [notice, setNotice] = useState<Notice | null>(null);
  const hiddenAt = useRef<number | null>(null);

  useEffect(() => {
    if (!watching) return undefined;
    hiddenAt.current = null;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        hiddenAt.current ??= clock.now();
      } else if (state === 'active' && hiddenAt.current !== null) {
        const seconds = awaySeconds(hiddenAt.current, clock.now());
        hiddenAt.current = null;
        setNotice({ key: resetKey, seconds });
      }
    });
    return () => subscription.remove();
  }, [resetKey, watching, clock]);

  return {
    seconds: watching && notice?.key === resetKey ? notice.seconds : null,
    close: () => setNotice(null),
  };
}
