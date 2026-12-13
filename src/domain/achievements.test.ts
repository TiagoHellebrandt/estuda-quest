import { newAchievements, toCelebrate } from './achievements';
import type { AchievementCode } from './schemas';

const none = new Set<AchievementCode>();
const stats = { perfectBlocks: 0, streakCurrent: 0, questionsAnswered: 0 };

describe('newAchievements', () => {
  it('sem marca atingida, nada sai', () => {
    expect(newAchievements(stats, none)).toEqual([]);
  });

  it('cada conquista sai quando a marca é atingida', () => {
    expect(newAchievements({ ...stats, perfectBlocks: 1 }, none)).toEqual(['FIRST_PERFECT_BLOCK']);
    expect(newAchievements({ ...stats, streakCurrent: 7 }, none)).toEqual(['STREAK_7']);
    expect(newAchievements({ ...stats, questionsAnswered: 100 }, none)).toEqual(['QUESTIONS_100']);
  });

  it('logo antes da marca, nada sai', () => {
    expect(
      newAchievements({ perfectBlocks: 0, streakCurrent: 6, questionsAnswered: 99 }, none),
    ).toEqual([]);
  });

  it('cada conquista sai uma vez só', () => {
    const all = { perfectBlocks: 3, streakCurrent: 9, questionsAnswered: 150 };
    const first = newAchievements(all, none);
    expect(first).toEqual(['FIRST_PERFECT_BLOCK', 'STREAK_7', 'QUESTIONS_100']);
    expect(newAchievements(all, new Set(first))).toEqual([]);
  });

  it('com parte já liberada, sai só a que falta', () => {
    const all = { perfectBlocks: 1, streakCurrent: 7, questionsAnswered: 100 };
    expect(
      newAchievements(all, new Set<AchievementCode>(['FIRST_PERFECT_BLOCK', 'STREAK_7'])),
    ).toEqual(['QUESTIONS_100']);
  });
});

describe('toCelebrate', () => {
  it('anima só o código que ainda não foi celebrado', () => {
    expect(toCelebrate(['FIRST_PERFECT_BLOCK', 'STREAK_7'], ['STREAK_7'])).toEqual([
      'FIRST_PERFECT_BLOCK',
    ]);
  });

  it('resposta repetida com a conquista já celebrada não anima de novo', () => {
    expect(toCelebrate(['QUESTIONS_100'], ['QUESTIONS_100'])).toEqual([]);
  });

  it('o mesmo código repetido na lista anima uma vez', () => {
    expect(toCelebrate(['QUESTIONS_100', 'QUESTIONS_100'], [])).toEqual(['QUESTIONS_100']);
  });
});
