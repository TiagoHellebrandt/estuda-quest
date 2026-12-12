import { compareRanking, mergeRankingPages } from './ranking';
import type { RankingItem } from './schemas';
import { weekStart } from './time';

const avatar = { skinTone: 0, hairStyle: 0, hairColor: 0, equippedItemIds: [] };
const item = (
  userId: string,
  weekPoints: number,
  reachedAt = '2026-12-12T15:00:00Z',
  position = 1,
): RankingItem => ({
  position,
  userId,
  displayName: userId,
  avatar,
  weekPoints,
  reachedAt,
});

describe('compareRanking', () => {
  it('mais pontos vem primeiro', () => {
    expect([item('b', 10), item('a', 30)].sort(compareRanking).map((i) => i.userId)).toEqual([
      'a',
      'b',
    ]);
  });

  it('empate em pontos: quem chegou primeiro vem antes', () => {
    const early = item('z', 50, '2026-12-10T10:00:00Z');
    const late = item('a', 50, '2026-12-11T10:00:00Z');
    expect([late, early].sort(compareRanking).map((i) => i.userId)).toEqual(['z', 'a']);
  });

  it('empate em pontos e horário: decide o id do aluno', () => {
    expect([item('b', 50), item('a', 50)].sort(compareRanking).map((i) => i.userId)).toEqual([
      'a',
      'b',
    ]);
  });
});

describe('mergeRankingPages', () => {
  it('aluno repetido entre páginas aparece uma vez, com a versão mais nova', () => {
    const page1 = [item('a', 90), item('b', 80), item('c', 70)];
    const page2 = [item('d', 60), item('c', 95, '2026-12-12T16:00:00Z')];
    const merged = mergeRankingPages([page1, page2]);
    expect(merged.map((i) => i.userId)).toEqual(['c', 'a', 'b', 'd']);
    expect(merged.find((i) => i.userId === 'c')?.weekPoints).toBe(95);
  });

  it('a posição sai da ordem final, sem posição dividida', () => {
    const merged = mergeRankingPages([[item('a', 50, undefined, 1), item('b', 50, undefined, 1)]]);
    expect(merged.map((i) => i.position)).toEqual([1, 2]);
  });
});

describe('weekStart', () => {
  // Dezembro de 2026: segunda 7, sábado 12, domingo 13, segunda 14.
  it('a semana começa na segunda', () => {
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
    expect(weekStart('2026-12-12')).toBe('2026-12-07');
  });

  it('domingo fica na mesma semana', () => {
    expect(weekStart('2026-12-13')).toBe('2026-12-07');
  });

  it('a segunda seguinte abre outra semana', () => {
    expect(weekStart('2026-12-14')).toBe('2026-12-14');
  });
});
