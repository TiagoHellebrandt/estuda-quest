import { calculatePoints, clampElapsedMs, earnsSpeedBonus } from './points';

const base = {
  correct: true,
  elapsedMs: 40_000,
  timeLimitMs: 60_000,
  streakActive: false,
  leftApp: false,
};

describe('calculatePoints', () => {
  it('acerto vale 10', () => {
    expect(calculatePoints(base)).toEqual({ base: 10, speedBonus: 0, multiplier: 1, total: 10 });
  });

  it('acerto em menos de 30 s vale 15', () => {
    expect(calculatePoints({ ...base, elapsedMs: 12_000 }).total).toBe(15);
  });

  it('streak ativo multiplica o total: 10 vira 12 e 15 vira 18', () => {
    expect(calculatePoints({ ...base, streakActive: true }).total).toBe(12);
    expect(calculatePoints({ ...base, elapsedMs: 12_000, streakActive: true })).toEqual({
      base: 10,
      speedBonus: 5,
      multiplier: 1.2,
      total: 18,
    });
  });

  it('erro vale 0, mesmo com streak', () => {
    expect(calculatePoints({ ...base, correct: false, streakActive: true })).toEqual({
      base: 0,
      speedBonus: 0,
      multiplier: 1,
      total: 0,
    });
  });

  it('timer zerado conta como errada', () => {
    expect(calculatePoints({ ...base, elapsedMs: 60_000 }).total).toBe(0);
    expect(calculatePoints({ ...base, elapsedMs: 59_999 }).total).toBe(10);
  });

  it('sair do app na questão tira o bônus de rapidez', () => {
    expect(calculatePoints({ ...base, elapsedMs: 12_000, leftApp: true }).total).toBe(10);
  });

  it('"menos de 30 s" é estrito: 29.999 ms ganha e 30.000 não', () => {
    expect(calculatePoints({ ...base, elapsedMs: 29_999 }).speedBonus).toBe(5);
    expect(calculatePoints({ ...base, elapsedMs: 30_000 }).speedBonus).toBe(0);
  });
});

describe('clampElapsedMs', () => {
  it('aceita o tempo do celular só até o limite do timer', () => {
    expect(clampElapsedMs(12_000, 45_000)).toBe(12_000);
    expect(clampElapsedMs(90_000, 45_000)).toBe(45_000);
  });

  it('tempo negativo vira 0', () => {
    expect(clampElapsedMs(-5, 45_000)).toBe(0);
  });
});

describe('earnsSpeedBonus', () => {
  it('menos de 30 s e sem sair do app', () => {
    expect(earnsSpeedBonus(29_999, false)).toBe(true);
    expect(earnsSpeedBonus(30_000, false)).toBe(false);
    expect(earnsSpeedBonus(10_000, true)).toBe(false);
  });
});
