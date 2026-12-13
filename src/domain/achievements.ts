import type { AchievementCode } from './schemas';

export type AchievementStats = {
  perfectBlocks: number;
  streakCurrent: number;
  questionsAnswered: number;
};

// Conquista nova é um item a mais nesta lista (ARCHITECTURE.md, seção 3, "O").
export const ACHIEVEMENT_RULES: readonly {
  code: AchievementCode;
  earned: (s: AchievementStats) => boolean;
}[] = [
  { code: 'FIRST_PERFECT_BLOCK', earned: (s) => s.perfectBlocks >= 1 },
  { code: 'STREAK_7', earned: (s) => s.streakCurrent >= 7 },
  { code: 'QUESTIONS_100', earned: (s) => s.questionsAnswered >= 100 },
];

/** Devolve só as conquistas novas; as já liberadas nunca repetem. */
export const newAchievements = (
  stats: AchievementStats,
  unlocked: ReadonlySet<AchievementCode>,
): AchievementCode[] =>
  ACHIEVEMENT_RULES.filter((rule) => rule.earned(stats) && !unlocked.has(rule.code)).map(
    (rule) => rule.code,
  );

/**
 * O que animar agora: os códigos que o servidor mandou e que o aparelho ainda não celebrou.
 * Uma resposta repetida (replayed) traz a mesma conquista e não anima de novo; se a primeira
 * resposta se perdeu (500 depois de gravar), a repetida é a primeira a chegar e anima uma vez.
 */
export const toCelebrate = (
  received: readonly AchievementCode[],
  celebrated: readonly AchievementCode[],
): AchievementCode[] => [...new Set(received)].filter((code) => !celebrated.includes(code));
