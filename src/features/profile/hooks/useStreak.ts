import { streakView } from '@/domain/streakView';
import { useMe } from '@/lib/useMe';
import { useOnline } from '@/lib/useOnline';

/**
 * O streak do GET /me, sem nada somado no aparelho: a fila e o relógio local não entram aqui.
 * Offline, fica o último valor que o servidor mandou (o cache do TanStack).
 */
export function useStreak() {
  const online = useOnline();
  const query = useMe((me) => ({
    current: me.progress.streak.current,
    view: streakView(me.progress.streak, me.progress.questionsAnswered),
  }));
  return { query, online };
}
