import { useQuery } from '@tanstack/react-query';

import { meQuery } from '@/api/me';
import { streakView } from '@/domain/streakView';
import { useServices } from '@/lib/services';
import { useOnline } from '@/lib/useOnline';

/**
 * O streak do GET /me, sem nada somado no aparelho: a fila e o relógio local não entram aqui.
 * Offline, fica o último valor que o servidor mandou (o cache do TanStack).
 */
export function useStreak() {
  const { http } = useServices();
  const online = useOnline();
  const query = useQuery({
    ...meQuery(http),
    select: (me) => ({
      current: me.progress.streak.current,
      view: streakView(me.progress.streak, me.progress.questionsAnswered),
    }),
  });
  return { query, online };
}
