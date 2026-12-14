import {
  achievementProgress,
  fireBadgeDaysLeft,
  newAchievements,
  toCelebrate,
} from './achievements';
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

describe('achievementProgress', () => {
  it('mostra quanto falta para a marca de cada conquista', () => {
    const now = { perfectBlocks: 0, streakCurrent: 3, questionsAnswered: 78 };
    expect(achievementProgress('FIRST_PERFECT_BLOCK', now)).toEqual({ current: 0, target: 1 });
    expect(achievementProgress('STREAK_7', now)).toEqual({ current: 3, target: 7 });
    expect(achievementProgress('QUESTIONS_100', now)).toEqual({ current: 78, target: 100 });
  });

  it('passou da marca, para na marca', () => {
    const now = { perfectBlocks: 4, streakCurrent: 12, questionsAnswered: 230 };
    expect(achievementProgress('FIRST_PERFECT_BLOCK', now)).toEqual({ current: 1, target: 1 });
    expect(achievementProgress('STREAK_7', now)).toEqual({ current: 7, target: 7 });
    expect(achievementProgress('QUESTIONS_100', now)).toEqual({ current: 100, target: 100 });
  });
});

describe('fireBadgeDaysLeft (o selo de fogo da tela do streak perdido)', () => {
  it('diz quantos dias faltam para o STREAK_7 a partir do streak atual', () => {
    expect(fireBadgeDaysLeft([], 0)).toBe(7);
    expect(fireBadgeDaysLeft([], 5)).toBe(2);
    expect(fireBadgeDaysLeft([], 9)).toBe(0);
  });

  it('com o selo já liberado, não há o que mostrar', () => {
    expect(fireBadgeDaysLeft(['STREAK_7'], 2)).toBeNull();
    expect(fireBadgeDaysLeft(['QUESTIONS_100'], 2)).toBe(5);
    expect(fireBadgeDaysLeft(['FIRST_PERFECT_BLOCK', 'STREAK_7', 'QUESTIONS_100'], 2)).toBeNull();
  });
});
