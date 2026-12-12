import type { RankingItem } from './schemas';

const byId = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Pontos da semana, depois quem chegou primeiro (horário do servidor), depois o id do aluno. */
export const compareRanking = (a: RankingItem, b: RankingItem): number =>
  b.weekPoints - a.weekPoints ||
  Date.parse(a.reachedAt) - Date.parse(b.reachedAt) ||
  byId(a.userId, b.userId);

/**
 * Junta as páginas sem repetir aluno: a versão mais nova (página mais adiante) vence.
 * A posição sai da ordem final, sem posição dividida.
 */
export function mergeRankingPages(pages: readonly (readonly RankingItem[])[]): RankingItem[] {
  const byUser = new Map<string, RankingItem>();
  for (const page of pages) for (const item of page) byUser.set(item.userId, item);
  return [...byUser.values()]
    .sort(compareRanking)
    .map((item, index) => ({ ...item, position: index + 1 }));
}
