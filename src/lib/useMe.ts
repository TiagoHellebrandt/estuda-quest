import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { meQuery } from '@/api/me';
import type { MeResponse } from '@/domain/schemas';

import { useServices } from './services';

/**
 * GET /me pelo TanStack Query, sempre do servidor. Com `select`, a tela assina só o pedaço que
 * usa (streak, nível, conquistas) e não renderiza quando o resto muda.
 */
export function useMe(): UseQueryResult<MeResponse>;
export function useMe<T>(select: (me: MeResponse) => T): UseQueryResult<T>;
export function useMe<T>(select?: (me: MeResponse) => T) {
  const { http } = useServices();
  return useQuery({ ...meQuery(http), select });
}
