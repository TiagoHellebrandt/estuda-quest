import { levelProgress, OUTFITS } from '@/domain/level';
import { useMe } from '@/lib/useMe';

export type OutfitView = { id: string; level: number; unlocked: boolean };
export type LevelView = { level: number; current: number; needed: number; outfits: OutfitView[] };

/**
 * Nível e roupas do aluno (GET /me). Vale o servidor: o nível e as roupas liberadas vêm do
 * /me; o XP só desenha a barra dentro do nível.
 */
export function useLevel() {
  return useMe(({ progress }): LevelView => {
    const { current, needed } = levelProgress(progress.xp);
    const unlocked = new Set(progress.unlockedItemIds);
    return {
      level: progress.level,
      current,
      needed,
      outfits: OUTFITS.map((item) => ({ ...item, unlocked: unlocked.has(item.id) })),
    };
  });
}
