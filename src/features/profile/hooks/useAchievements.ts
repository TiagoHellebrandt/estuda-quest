import { useQuery } from '@tanstack/react-query';

import { meQuery } from '@/api/me';
import { useServices } from '@/lib/services';

/** As conquistas que o servidor já liberou (GET /me): viram selos no perfil. */
export function useAchievements() {
  const { http } = useServices();
  return useQuery({
    ...meQuery(http),
    select: (me) => new Set(me.progress.achievements.map((a) => a.code)),
  });
}
