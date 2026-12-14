import { ACHIEVEMENT_RULES, achievementProgress } from '@/domain/achievements';
import type { AchievementCode } from '@/domain/schemas';
import { toSpDay } from '@/domain/time';
import { useMe } from '@/lib/useMe';

/**
 * Cada conquista na aba: liberada (com o dia), começada (com a barra) ou bloqueada e sem começar
 * (com o cadeado e a meta), como em Conquistas.dc.html e ConquistasNovo.dc.html.
 */
export type AchievementCard =
  | { code: AchievementCode; state: 'unlocked'; current: number; target: number; day: string }
  | { code: AchievementCode; state: 'progress'; current: number; target: number }
  | {
      code: AchievementCode;
      state: 'locked';
      current: number;
      target: number;
      /** Mostra o "0 de N": falso quando o contrato não diz quanto falta (bloco perfeito). */
      showZero: boolean;
    };

export type AchievementsView = {
  unlocked: number;
  total: number;
  /** O aluno ainda não respondeu nada: aparece o "Abrir o primeiro baú". */
  firstChest: boolean;
  cards: AchievementCard[];
};

/**
 * As conquistas da aba, do GET /me. Vale o servidor: liberada é só a que o /me traz; o progresso
 * vem do streak e das questões do servidor. O /me não manda quantas o aluno acertou no melhor
 * baú, então o bloco perfeito não liberado não tem barra.
 */
export function useAchievements() {
  return useMe(({ progress }): AchievementsView => {
    const days = new Map(progress.achievements.map((a) => [a.code, toSpDay(a.unlockedAt)]));
    const stats = {
      perfectBlocks: 0,
      streakCurrent: progress.streak.current,
      questionsAnswered: progress.questionsAnswered,
    };
    const cards = ACHIEVEMENT_RULES.map(({ code }): AchievementCard => {
      const { current, target } = achievementProgress(code, stats);
      const day = days.get(code);
      if (day !== undefined) return { code, state: 'unlocked', current: target, target, day };
      if (current > 0) return { code, state: 'progress', current, target };
      const showZero = code !== 'FIRST_PERFECT_BLOCK' || progress.questionsAnswered === 0;
      return { code, state: 'locked', current, target, showZero };
    });
    return {
      unlocked: days.size,
      total: ACHIEVEMENT_RULES.length,
      firstChest: progress.questionsAnswered === 0,
      cards,
    };
  });
}
