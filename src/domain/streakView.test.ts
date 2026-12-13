import { streakView } from './streakView';

const streak = (current: number, todayCounted: boolean) => ({
  current,
  todayCounted,
  activeForMultiplier: current - (todayCounted ? 1 : 0) >= 1,
});

describe('streakView', () => {
  it('hoje já contou: streak de pé', () => {
    expect(streakView(streak(3, true), 12)).toBe('counted');
  });

  it('tem streak e hoje ainda não respondeu: ainda dá para manter', () => {
    expect(streakView(streak(3, false), 12)).toBe('pending');
  });

  it('streak em zero depois de já ter respondido: streak perdido', () => {
    expect(streakView(streak(0, false), 12)).toBe('lost');
  });

  it('aluno que nunca respondeu não perdeu nada', () => {
    expect(streakView(streak(0, false), 0)).toBe('none');
  });
});
