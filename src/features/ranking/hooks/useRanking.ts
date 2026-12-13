import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useCallback } from 'react';

import { mergeRankingPages } from '@/domain/ranking';
import { RankingResponse } from '@/domain/schemas';
import { useServices } from '@/lib/services';

export const RANKING_KEY = ['ranking'] as const;
export const RANKING_PER_PAGE = 20;

/**
 * Ranking da semana (R05) em páginas. As páginas se juntam sem repetir aluno (vale a versão mais
 * nova) e a minha linha vem do campo `me` da resposta mais nova.
 */
export function useRanking() {
  const { http } = useServices();
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: RANKING_KEY,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      http.request({
        method: 'GET',
        path: `/ranking?page=${pageParam}&perPage=${RANKING_PER_PAGE}`,
        schema: RankingResponse,
      }),
    getNextPageParam: (last) => (last.page * last.perPage < last.total ? last.page + 1 : undefined),
    select: (data) => {
      const latest = data.pages[data.pages.length - 1];
      return {
        items: mergeRankingPages(data.pages.map((p) => p.items)),
        me: latest?.me ?? null,
        total: latest?.total ?? 0,
      };
    },
  });

  // Puxar para atualizar recomeça da página 1, sem apagar a lista da tela enquanto busca.
  const { refetch } = query;
  const refresh = useCallback(async () => {
    queryClient.setQueryData<InfiniteData<RankingResponse, number>>(RANKING_KEY, (data) =>
      data ? { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) } : data,
    );
    await refetch();
  }, [queryClient, refetch]);

  return { ...query, refresh };
}
