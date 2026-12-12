import { computeStreak, resolveAnswerInstant } from './streak';
import { toSpDay } from './time';

// Dezembro de 2026: sexta 11, sábado 12, domingo 13, segunda 14.
const days = (...list: string[]) => new Set(list);

describe('toSpDay', () => {
  it('usa São Paulo em UTC−3 fixo', () => {
    expect(toSpDay('2026-12-12T02:59:59Z')).toBe('2026-12-11');
    expect(toSpDay('2026-12-12T03:00:00Z')).toBe('2026-12-12');
  });
});

describe('computeStreak', () => {
  it('domingo não conta nem quebra', () => {
    expect(computeStreak(days('2026-12-11', '2026-12-12', '2026-12-14'), '2026-12-14')).toEqual({
      current: 3,
      todayCounted: true,
      activeForMultiplier: true,
    });
  });

  it('no domingo, hoje não conta e a sequência continua', () => {
    expect(computeStreak(days('2026-12-11', '2026-12-12'), '2026-12-13')).toEqual({
      current: 2,
      todayCounted: false,
      activeForMultiplier: true,
    });
  });

  it('resposta no domingo não vira dia de streak', () => {
    expect(computeStreak(days('2026-12-13'), '2026-12-14').current).toBe(0);
  });

  it('primeiro dia conta, mas não ativa o ×1,2', () => {
    expect(computeStreak(days('2026-12-14'), '2026-12-14')).toEqual({
      current: 1,
      todayCounted: true,
      activeForMultiplier: false,
    });
  });

  it('antes de responder hoje, a sequência de ontem continua valendo', () => {
    expect(computeStreak(days('2026-12-11', '2026-12-12'), '2026-12-14')).toEqual({
      current: 2,
      todayCounted: false,
      activeForMultiplier: true,
    });
  });

  it('um dia útil sem resposta quebra a sequência', () => {
    expect(computeStreak(days('2026-12-10', '2026-12-12'), '2026-12-12').current).toBe(1);
  });
});

describe('resolveAnswerInstant', () => {
  const lastContactAt = '2026-12-11T20:00:00.000Z';
  const receivedAt = '2026-12-11T23:00:00.000Z';

  it('dentro da janela, vale a hora do aparelho', () => {
    expect(resolveAnswerInstant('2026-12-11T21:30:00.000Z', lastContactAt, receivedAt)).toBe(
      '2026-12-11T21:30:00.000Z',
    );
  });

  it('relógio adiantado não cria dia', () => {
    const instant = resolveAnswerInstant('2026-12-12T13:00:00.000Z', lastContactAt, receivedAt);
    expect(instant).toBe(receivedAt);
    expect(toSpDay(instant)).toBe('2026-12-11');
  });

  it('relógio atrasado não salva o dia anterior', () => {
    expect(resolveAnswerInstant('2026-12-10T12:00:00.000Z', lastContactAt, receivedAt)).toBe(
      lastContactAt,
    );
  });
});
