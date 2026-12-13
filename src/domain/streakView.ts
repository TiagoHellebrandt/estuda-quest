import type { Streak } from './schemas';

/** Como a tela mostra o streak que o servidor mandou. O app nunca soma dia localmente. */
export type StreakView = 'counted' | 'pending' | 'lost' | 'none';

/**
 * counted: hoje já contou. pending: tem streak e hoje ainda pode contar até 23h59.
 * lost: o streak voltou a zero depois de o aluno já ter respondido (S16). none: nunca respondeu.
 */
export function streakView(streak: Streak, questionsAnswered: number): StreakView {
  if (streak.current > 0) return streak.todayCounted ? 'counted' : 'pending';
  return questionsAnswered > 0 ? 'lost' : 'none';
}
