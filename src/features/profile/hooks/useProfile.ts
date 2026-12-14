import { achievementProgress } from '@/domain/achievements';
import { levelProgress, OUTFITS } from '@/domain/level';
import type { AchievementCode, Avatar, MeResponse } from '@/domain/schemas';
import { streakView, type StreakView } from '@/domain/streakView';
import { streakWeek, type WeekDay } from '@/domain/streakWeek';
import { toSpDay } from '@/domain/time';
import { useMe } from '@/lib/useMe';

export type OutfitView = { id: string; level: number; unlocked: boolean };

export type ProfileView = {
  name: string;
  avatar: Avatar;
  level: number;
  /** XP dentro do nível e o que o nível pede. */
  current: number;
  needed: number;
  weekPoints: number;
  questionsAnswered: number;
  streak: {
    current: number;
    view: StreakView;
    multiplier: boolean;
    /** A semana atual, de segunda a domingo, do streak e do dia do servidor. */
    week: WeekDay[];
    /** Dias que faltam para o selo de fogo (STREAK_7); null se ele já saiu. */
    fireBadgeDays: number | null;
  };
  /** Dia (São Paulo) em que cada conquista liberada saiu. */
  achievements: ReadonlyMap<AchievementCode, string>;
  outfits: OutfitView[];
  /** Hoje em São Paulo, pela hora do servidor. */
  today: string;
};

/**
 * Tudo o que o perfil mostra, do GET /me. Vale o servidor: nível, streak, conquistas e roupas
 * liberadas vêm do /me; o app não soma nada localmente.
 */
export function useProfile() {
  return useMe(({ user, progress, serverTime }): ProfileView => {
    const { current, needed } = levelProgress(progress.xp);
    const unlocked = new Set(progress.unlockedItemIds);
    return {
      name: user.displayName,
      avatar: user.avatar,
      level: progress.level,
      current,
      needed,
      weekPoints: progress.weekPoints,
      questionsAnswered: progress.questionsAnswered,
      streak: {
        current: progress.streak.current,
        view: streakView(progress.streak, progress.questionsAnswered),
        multiplier: progress.streak.activeForMultiplier,
        week: streakWeek(progress.streak, toSpDay(serverTime)),
        fireBadgeDays: fireBadgeDays(progress),
      },
      achievements: new Map(progress.achievements.map((a) => [a.code, toSpDay(a.unlockedAt)])),
      outfits: OUTFITS.map((item) => ({ ...item, unlocked: unlocked.has(item.id) })),
      today: toSpDay(serverTime),
    };
  });
}

function fireBadgeDays(progress: MeResponse['progress']): number | null {
  if (progress.achievements.some((a) => a.code === 'STREAK_7')) return null;
  const { current, target } = achievementProgress('STREAK_7', {
    perfectBlocks: 0,
    streakCurrent: progress.streak.current,
    questionsAnswered: progress.questionsAnswered,
  });
  return target - current;
}
