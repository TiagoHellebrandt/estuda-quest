import { streakWeek } from './streakWeek';

const states = (week: ReturnType<typeof streakWeek>) => week.map((d) => d.state);

// Semana de 7 a 13/12/2026: 7 é segunda e 13 é domingo.
describe('streakWeek: a semana do streak a partir do que o servidor mandou', () => {
  it('sexta com 6 dias e hoje contado (Perfil.dc.html): seg a qui feitos, sex feito hoje', () => {
    const week = streakWeek(
      { current: 6, todayCounted: true, activeForMultiplier: true },
      '2026-12-11',
    );
    expect(week.map((d) => d.day)).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);
    expect(states(week)).toEqual(['done', 'done', 'done', 'done', 'doneToday', 'later', 'sunday']);
  });

  it('sábado com 3 dias e hoje ainda não: qua a sex feitos, seg e ter sem bloco', () => {
    const week = streakWeek(
      { current: 3, todayCounted: false, activeForMultiplier: true },
      '2026-12-12',
    );
    expect(states(week)).toEqual(['missed', 'missed', 'done', 'done', 'done', 'today', 'sunday']);
  });

  it('no domingo, o streak vem de sábado e o domingo não quebra', () => {
    const week = streakWeek(
      { current: 2, todayCounted: false, activeForMultiplier: true },
      '2026-12-13',
    );
    expect(states(week)).toEqual([
      'missed',
      'missed',
      'missed',
      'missed',
      'done',
      'done',
      'sunday',
    ]);
  });

  it('na segunda, o streak da semana passada não aparece nesta semana', () => {
    const week = streakWeek(
      { current: 4, todayCounted: false, activeForMultiplier: true },
      '2026-12-14',
    );
    expect(states(week)).toEqual(['today', 'later', 'later', 'later', 'later', 'later', 'sunday']);
  });

  it('sem streak, os dias que já passaram ficam sem bloco', () => {
    const week = streakWeek(
      { current: 0, todayCounted: false, activeForMultiplier: false },
      '2026-12-10',
    );
    expect(states(week)).toEqual([
      'missed',
      'missed',
      'missed',
      'today',
      'later',
      'later',
      'sunday',
    ]);
  });
});
