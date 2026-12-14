import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import type { HttpClient } from '@/api/httpClient';
import { Block } from '@/domain/schemas';
import { useServices } from '@/lib/services';

/** Chave do bloco que vem depois de afterBlockId (null = o próximo do aluno). */
export const blockKey = (afterBlockId: string | null) =>
  ['block', afterBlockId ?? 'current'] as const;

function blockQuery(http: HttpClient, afterBlockId: string | null) {
  return {
    queryKey: blockKey(afterBlockId),
    queryFn: () =>
      http.request({
        method: 'GET',
        path: afterBlockId
          ? `/blocks/next?afterBlockId=${encodeURIComponent(afterBlockId)}`
          : '/blocks/next',
        schema: Block,
      }),
    staleTime: Infinity, // questões e gabarito não mudam: o que está salvo vale
  };
}

function prefetchNext(queryClient: QueryClient, http: HttpClient, block: Block) {
  // Se não houver próximo (404 NO_MORE_BLOCKS), a pré-carga só não guarda nada.
  void queryClient.prefetchQuery(blockQuery(http, block.id));
}

/** Bloco do baú. Assim que ele chega, o próximo já é buscado e salvo para offline. */
export function useBlock(afterBlockId: string | null) {
  const { http } = useServices();
  const queryClient = useQueryClient();
  const query = useQuery(blockQuery(http, afterBlockId));
  const block = query.data;

  useEffect(() => {
    if (block) prefetchNext(queryClient, http, block);
  }, [block, queryClient, http]);

  return query;
}

/**
 * O bloco que vem depois de blockId já está salvo? Só lê o cache (a pré-carga do useBlock):
 * não busca nada, e muda sozinho quando a pré-carga termina.
 */
export function useNextBlockSaved(blockId: string): boolean {
  const { http } = useServices();
  return useQuery({ ...blockQuery(http, blockId), enabled: false }).data !== undefined;
}
