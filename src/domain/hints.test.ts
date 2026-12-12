import { canRequestHint, remainingHints } from './hints';

const resetsAt = '2026-12-13T03:00:00Z';
const freemium = (used: number) => ({ used, limit: 3, resetsAt });
const premium = (used: number) => ({ used, limit: null, resetsAt });

describe('canRequestHint', () => {
  it('Freemium pede a 1ª, a 2ª e a 3ª dica do dia', () => {
    expect([0, 1, 2].map((used) => canRequestHint(freemium(used)))).toEqual([true, true, true]);
  });

  it('Freemium para na 3ª', () => {
    expect(canRequestHint(freemium(3))).toBe(false);
    expect(canRequestHint(freemium(4))).toBe(false);
  });

  it('Premium não tem limite', () => {
    expect(canRequestHint(premium(0))).toBe(true);
    expect(canRequestHint(premium(250))).toBe(true);
  });
});

describe('remainingHints', () => {
  it('Freemium mostra quantas faltam, sem ficar negativo', () => {
    expect(remainingHints(freemium(1))).toBe(2);
    expect(remainingHints(freemium(5))).toBe(0);
  });

  it('Premium não tem contador', () => {
    expect(remainingHints(premium(10))).toBeNull();
  });
});
