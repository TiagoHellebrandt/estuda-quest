import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

type Mark = { key: string; left: boolean };

/**
 * Anti-cola (R15, S09): marca quando o aluno manda o app para o fundo durante a questão. A marca
 * vale para a questão da resetKey e recomeça na próxima; com watching false (questão já
 * respondida), sair do app não marca nada. O tempo da questão continua correndo do mesmo jeito.
 */
export function useLeftApp(resetKey: string, watching: boolean): boolean {
  const [mark, setMark] = useState<Mark>({ key: resetKey, left: false });

  // Questão nova: recomeça já neste render, como no useCountdown.
  if (mark.key !== resetKey) setMark({ key: resetKey, left: false });

  useEffect(() => {
    if (!watching) return undefined;
    const subscription = AppState.addEventListener('change', (state) => {
      // Só 'background' conta: o 'inactive' do iOS (seletor de apps, central de notificações)
      // não tira o bônus, porque o aluno não chega a usar outro app.
      if (state === 'background') {
        setMark((m) => (m.key === resetKey && m.left ? m : { key: resetKey, left: true }));
      }
    });
    return () => subscription.remove();
  }, [resetKey, watching]);

  return mark.key === resetKey && mark.left;
}
