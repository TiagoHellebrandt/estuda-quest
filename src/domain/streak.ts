import type { Streak } from './schemas';
import { isSunday, prevDay } from './time';

/**
 * activeDays são dias de São Paulo com pelo menos 1 resposta, vindos do servidor.
 * Conta de segunda a sábado; domingo não conta nem quebra. Hoje ainda pode contar até 23h59.
 */
export function computeStreak(activeDays: ReadonlySet<string>, today: string): Streak {
  const todayCounted = !isSunday(today) && activeDays.has(today);
  let day = todayCounted ? today : prevDay(today);
  let current = 0;
  for (;;) {
    if (isSunday(day)) {
      day = prevDay(day);
      continue;
    }
    if (!activeDays.has(day)) break;
    current += 1;
    day = prevDay(day);
  }
  const before = todayCounted ? current - 1 : current;
  return { current, todayCounted, activeForMultiplier: before >= 1 };
}

/** O relógio do aparelho só posiciona a resposta entre o último contato e a chegada ao servidor. */
export function resolveAnswerInstant(
  clientAt: string,
  lastContactAt: string,
  receivedAt: string,
): string {
  const t = Math.min(
    Math.max(Date.parse(clientAt), Date.parse(lastContactAt)),
    Date.parse(receivedAt),
  );
  return new Date(t).toISOString();
}
