// Dia de São Paulo em UTC−3 fixo: o Brasil está sem horário de verão desde 2019.
// Não depende do suporte de fuso do Intl no Hermes; se o horário de verão voltar, muda só aqui.
const SP_OFFSET_MS = -3 * 60 * 60 * 1000;

const atNoon = (day: string) => new Date(`${day}T12:00:00Z`);

/** Instante UTC (ISO) para o dia local de São Paulo, 'AAAA-MM-DD'. */
export const toSpDay = (utc: string): string =>
  new Date(Date.parse(utc) + SP_OFFSET_MS).toISOString().slice(0, 10);

export const isSunday = (day: string): boolean => atNoon(day).getUTCDay() === 0;

export function addDays(day: string, amount: number): string {
  const d = atNoon(day);
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

export const prevDay = (day: string): string => addDays(day, -1);

/** Segunda-feira da semana do ranking (segunda 00h a domingo 23h59 em São Paulo). */
export function weekStart(day: string): string {
  const weekday = atNoon(day).getUTCDay(); // 0 = domingo
  return addDays(day, -((weekday + 6) % 7));
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Minutos (para cima) que faltam para a meia-noite de Brasília: quando as missões renovam. */
export function minutesToSpMidnight(utcMs: number): number {
  const elapsed = (((utcMs + SP_OFFSET_MS) % DAY_MS) + DAY_MS) % DAY_MS;
  return Math.ceil((DAY_MS - elapsed) / 60_000);
}

/** O dia e o mês de um dia AAAA-MM-DD, para "DD/MM" nos textos. */
export const dayMonth = (day: string): [string, string] => [day.slice(8), day.slice(5, 7)];
