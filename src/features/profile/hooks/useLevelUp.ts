import { useEffect, useRef, useState } from 'react';

import { useMe } from '@/lib/useMe';

/** A subida de nível confirmada: do nível que o aluno via até o novo (pode pular mais de um). */
export type LevelUp = { from: number; to: number };

/**
 * O nível novo que o servidor confirmou nesta sessão, para o aviso S13. O nível com que o app
 * abre não anima: só a subida depois dele.
 */
export function useLevelUp() {
  const { data: level } = useMe((me) => me.progress.level);
  const seen = useRef<number | null>(null);
  const [showing, setShowing] = useState<LevelUp | null>(null);

  useEffect(() => {
    if (level === undefined) return;
    const from = seen.current;
    if (from !== null && level > from) setShowing({ from, to: level });
    seen.current = level;
  }, [level]);

  return { levelUp: showing, dismiss: () => setShowing(null) };
}
