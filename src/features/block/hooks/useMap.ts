import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { meQuery } from '@/api/me';
import { chestList, isBlockDone } from '@/domain/chests';
import type { Block } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';

import { blockKey } from './useBlock';

/** Baús do mapa a partir do progresso do servidor (GET /me). */
export function useMap() {
  const { http } = useServices();
  const queryClient = useQueryClient();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const query = useQuery(meQuery(http));
  const { refetch } = query;
  const blocksCompleted = query.data?.progress.blocksCompleted;
  const avatar = query.data?.user.avatar;

  // O mapa continua montado embaixo do bloco: ao voltar, o progresso é buscado de novo.
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const openNext = () => {
    // O bloco salvo como atual pode já estar feito: entra o pré-carregado no lugar dele.
    const current = queryClient.getQueryData<Block>(blockKey(null));
    if (current && blocksCompleted !== undefined && isBlockDone(current, blocksCompleted)) {
      const next = queryClient.getQueryData<Block>(blockKey(current.id));
      if (next && !isBlockDone(next, blocksCompleted)) {
        queryClient.setQueryData(blockKey(null), next);
      } else {
        queryClient.removeQueries({ queryKey: blockKey(null) });
      }
    }
    navigation.navigate('Block', { afterBlockId: null });
  };

  return {
    status:
      blocksCompleted !== undefined
        ? ('ready' as const)
        : query.isError
          ? ('error' as const)
          : ('loading' as const),
    chests: blocksCompleted === undefined ? [] : chestList(blocksCompleted),
    blocksCompleted,
    avatar,
    retry: () => void refetch(),
    openNext,
  };
}
