import { awaySeconds } from './away';

describe('awaySeconds (S09)', () => {
  it('conta os segundos fora do app, arredondados', () => {
    expect(awaySeconds(1_000, 15_000)).toBe(14);
    expect(awaySeconds(0, 14_400)).toBe(14);
    expect(awaySeconds(0, 14_600)).toBe(15);
  });

  it('uma saída rápida ainda conta como 1 s, nunca 0', () => {
    expect(awaySeconds(5_000, 5_200)).toBe(1);
    expect(awaySeconds(5_000, 5_000)).toBe(1);
  });

  it('relógio que volta para trás não dá tempo negativo', () => {
    expect(awaySeconds(10_000, 4_000)).toBe(1);
  });
});
