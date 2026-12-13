import {
  addPending,
  confirmPending,
  displayedTotal,
  isNewerTotals,
  seedTotals,
  type TotalsState,
} from './totals';

const totals = (totalPoints: number, questionsAnswered: number) => ({
  totalPoints,
  weekPoints: totalPoints,
  questionsAnswered,
});
const start: TotalsState = { confirmed: totals(100, 10), pending: {} };
const shown = (s: TotalsState) => displayedTotal(s.confirmed.totalPoints, s.pending);

describe('displayedTotal', () => {
  it('soma os confirmados e os pendentes', () => {
    expect(displayedTotal(100, { a: 18, b: 10 })).toBe(128);
    expect(displayedTotal(100, {})).toBe(100);
  });
});

describe('isNewerTotals', () => {
  it('questionsAnswered serve de versão dos totais', () => {
    expect(isNewerTotals({ questionsAnswered: 11 }, { questionsAnswered: 10 })).toBe(true);
    expect(isNewerTotals({ questionsAnswered: 10 }, { questionsAnswered: 10 })).toBe(true);
    expect(isNewerTotals({ questionsAnswered: 9 }, { questionsAnswered: 10 })).toBe(false);
  });
});

describe('confirmPending', () => {
  it('servidor abaixo do otimista troca sem passar por zero', () => {
    const optimistic = addPending(start, 'a', 18);
    const confirmed = confirmPending(optimistic, 'a', totals(112, 11));
    const sequence = [start, optimistic, confirmed].map(shown);
    expect(sequence).toEqual([100, 118, 112]);
    expect(sequence).not.toContain(0);
    expect(confirmed.pending).toEqual({});
  });

  it('a troca de uma resposta não mexe nas outras pendentes', () => {
    const two = addPending(addPending(start, 'a', 18), 'b', 10);
    const after = confirmPending(two, 'a', totals(112, 11));
    expect(after.pending).toEqual({ b: 10 });
    expect(shown(after)).toBe(122);
  });

  it('totais mais velhos que os atuais não voltam o número', () => {
    const ahead: TotalsState = { confirmed: totals(130, 12), pending: { a: 18 } };
    const after = confirmPending(ahead, 'a', totals(112, 11));
    expect(after.confirmed.totalPoints).toBe(130);
    expect(shown(after)).toBe(130);
  });

  it('resposta repetida (replayed) não soma de novo', () => {
    const once = confirmPending(addPending(start, 'a', 18), 'a', totals(118, 11));
    const replay = confirmPending(once, 'a', totals(118, 11));
    expect(shown(replay)).toBe(118);
  });
});

describe('seedTotals (os selos do cabeçalho, F13-T01)', () => {
  const zero = { totalPoints: 0, weekPoints: 0, questionsAnswered: 0 };
  const server = { totalPoints: 1240, weekPoints: 60, questionsAnswered: 40 };

  it('sem resposta pendente, os totais do GET /me entram', () => {
    expect(seedTotals({ confirmed: zero, pending: {} }, server).confirmed).toEqual(server);
  });

  it('com resposta pendente, o servidor pode já contá-la: nada muda, para não somar duas vezes', () => {
    const state = { confirmed: zero, pending: { a1: 10 } };
    expect(seedTotals(state, server)).toBe(state);
  });

  it('um GET /me mais velho que o confirmado é ignorado', () => {
    const state = { confirmed: { ...server, questionsAnswered: 41 }, pending: {} };
    expect(seedTotals(state, server)).toBe(state);
  });
});
