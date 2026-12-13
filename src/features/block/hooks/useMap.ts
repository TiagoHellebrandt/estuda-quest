import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { blockToOpen, chestList } from '@/domain/chests';
import type { Block } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { useMe } from '@/lib/useMe';

import { blockKey } from './useBlock';

/** Baús do mapa a partir do progresso do servidor (GET /me). */
export function useMap() {
  const queryClient = useQueryClient();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const query = useMe();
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
    const current = queryClient.getQueryData<Block>(blockKey(null));
    const next = current && queryClient.getQueryData<Block>(blockKey(current.id));
    const choice = blockToOpen(current, next, blocksCompleted);
    if (choice === 'useNext' && next) queryClient.setQueryData(blockKey(null), next);
    if (choice === 'refetch') queryClient.removeQueries({ queryKey: blockKey(null) });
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
