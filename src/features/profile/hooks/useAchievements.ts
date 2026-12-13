import { useMe } from '@/lib/useMe';

/** As conquistas que o servidor já liberou (GET /me): viram selos no perfil. */
export function useAchievements() {
  return useMe((me) => new Set(me.progress.achievements.map((a) => a.code)));
}
