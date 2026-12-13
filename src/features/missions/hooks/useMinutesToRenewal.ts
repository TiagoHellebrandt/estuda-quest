import { useEffect, useState } from 'react';

import { minutesToSpMidnight } from '@/domain/time';
import { useServices } from '@/lib/services';

const MINUTE = 60_000;

/**
 * Minutos até as missões renovarem. A hora é a do servidor; o relógio do aparelho só mede quanto
 * passou desde que a resposta chegou, então um relógio errado não muda o prazo.
 */
export function useMinutesToRenewal(serverTime: string, receivedAt: number): number {
  const { clock } = useServices();
  const [now, setNow] = useState(() => clock.now());
  useEffect(() => {
    const id = setInterval(() => setNow(clock.now()), MINUTE);
    return () => clearInterval(id);
  }, [clock]);
  return minutesToSpMidnight(Date.parse(serverTime) + Math.max(0, now - receivedAt));
}
