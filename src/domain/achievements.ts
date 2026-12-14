import type { AchievementCode } from './schemas';

export type AchievementStats = {
  perfectBlocks: number;
  streakCurrent: number;
  questionsAnswered: number;
};

// Conquista nova é um item a mais nesta lista (ARCHITECTURE.md, seção 3, "O").
type AchievementRule = {
  code: AchievementCode;
  /** O número que a conquista conta e a marca que a libera. */
  count: (s: AchievementStats) => number;
  target: number;
};

export const ACHIEVEMENT_RULES: readonly (AchievementRule & {
  earned: (s: AchievementStats) => boolean;
})[] = (
  [
    { code: 'FIRST_PERFECT_BLOCK', count: (s) => s.perfectBlocks, target: 1 },
    { code: 'STREAK_7', count: (s) => s.streakCurrent, target: 7 },
    { code: 'QUESTIONS_100', count: (s) => s.questionsAnswered, target: 100 },
  ] satisfies AchievementRule[]
).map((rule) => ({ ...rule, earned: (s: AchievementStats) => rule.count(s) >= rule.target }));

export type AchievementProgress = { current: number; target: number };

/** Quanto já foi até a marca da conquista (a barra do perfil); passou da marca, para nela. */
export function achievementProgress(
  code: AchievementCode,
  stats: AchievementStats,
): AchievementProgress {
  const rule = ACHIEVEMENT_RULES.find((item) => item.code === code)!;
  return { current: Math.min(rule.target, Math.max(0, rule.count(stats))), target: rule.target };
}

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

/** Dias que faltam para o selo de fogo (STREAK_7) pelo streak atual; null se ele já saiu. */
export function fireBadgeDaysLeft(
  unlocked: readonly AchievementCode[],
  streakCurrent: number,
): number | null {
  if (unlocked.includes('STREAK_7')) return null;
  const { current, target } = achievementProgress('STREAK_7', {
    perfectBlocks: 0,
    streakCurrent,
    questionsAnswered: 0,
  });
  return target - current;
}
