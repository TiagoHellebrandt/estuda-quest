import { useQuery } from '@tanstack/react-query';

import { meQuery } from '@/api/me';
import { useServices } from '@/lib/services';

/** O aluno e a cota de dicas, sempre do servidor (TanStack Query). */
export function useMe() {
  const { http } = useServices();
  return useQuery(meQuery(http));
}
