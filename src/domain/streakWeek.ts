import type { Streak } from './schemas';
import { addDays, isSunday, prevDay, weekStart } from './time';

/**
 * done: dia do streak. doneToday: hoje já contou. today: hoje ainda pode contar. later: dia que
 * ainda vem. missed: dia que passou sem bloco (ou antes do streak). sunday: não conta nem quebra.
 */
export type WeekDayState = 'done' | 'doneToday' | 'today' | 'later' | 'missed' | 'sunday';
export type WeekDay = { day: string; state: WeekDayState };

/**
 * A semana atual (segunda a domingo) a partir do streak que o servidor mandou e do dia de hoje
 * do servidor (São Paulo). Os dias do streak são os `current` dias de segunda a sábado que
 * terminam hoje (se já contou) ou no dia válido anterior. O app não soma dia: só desenha.
 */
export function streakWeek(streak: Streak, today: string): WeekDay[] {
  const done = new Set<string>();
  let day = streak.todayCounted ? today : prevDay(today);
  for (let left = streak.current; left > 0; day = prevDay(day)) {
    if (isSunday(day)) continue;
    done.add(day);
    left -= 1;
  }
  const monday = weekStart(today);
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    return { day: d, state: stateOf(d, today, done) };
  });
}

function stateOf(day: string, today: string, done: ReadonlySet<string>): WeekDayState {
  if (isSunday(day)) return 'sunday';
  if (day === today) return done.has(day) ? 'doneToday' : 'today';
  if (day > today) return 'later';
  return done.has(day) ? 'done' : 'missed';
}
