import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { meQuery } from '@/api/me';
import { useServices } from '@/lib/services';

/**
 * O nível novo que o servidor confirmou nesta sessão, para o aviso S13. O nível com que o app
 * abre não anima: só a subida depois dele.
 */
export function useLevelUp() {
  const { http } = useServices();
  const { data: level } = useQuery({ ...meQuery(http), select: (me) => me.progress.level });
  const seen = useRef<number | null>(null);
  const [showing, setShowing] = useState<number | null>(null);

  useEffect(() => {
    if (level === undefined) return;
    if (seen.current !== null && level > seen.current) setShowing(level);
    seen.current = level;
  }, [level]);

  return { level: showing, dismiss: () => setShowing(null) };
}
