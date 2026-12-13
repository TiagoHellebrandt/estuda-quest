import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchFlags, flagsKey } from '@/api/flags';
import { useServices } from '@/lib/services';

export type GamificationFlag = 'loading' | 'on' | 'off';

/**
 * Flag da gamificação (R07). Vale o último valor salvo, mesmo se o servidor falhar depois;
 * sem valor salvo e sem resposta, começa desligada e assim fica enquanto busca de novo.
 */
export function useGamificationFlag(enabled: boolean): GamificationFlag {
  const { http } = useServices();
  const query = useQuery({ queryKey: flagsKey, queryFn: () => fetchFlags(http), enabled });
  if (query.data) return query.data.gamification ? 'on' : 'off';
  return query.errorUpdatedAt > 0 ? 'off' : 'loading';
}

/** Busca a flag de novo, sem montar outra consulta (a porta já observa a mesma chave). */
export function useRetryGamificationFlag(): () => void {
  const queryClient = useQueryClient();
  return () => void queryClient.refetchQueries({ queryKey: flagsKey });
}
