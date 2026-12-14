import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  followListQuery,
  profileQuery,
  searchUsersQuery,
  setFollow,
  SOCIAL_KEY,
  type FollowList,
} from '@/api/social';
import type { PublicProfile, UsersPage } from '@/domain/schemas';
import { useServices } from '@/lib/services';
import { useOnline } from '@/lib/useOnline';

import { applyFollow } from '../cache';

/** O estado de tela de uma consulta: dado vale mais que erro; sem dado e sem rede, offline. */
function statusOf(hasData: boolean, isError: boolean, online: boolean) {
  if (hasData) return 'ready';
  if (!online) return 'offline';
  return isError ? 'error' : 'loading';
}

export function useSearch(text: string) {
  const { http } = useServices();
  const online = useOnline();
  const query = text.trim();
  const result = useQuery({
    ...searchUsersQuery(http, query),
    enabled: query.length > 0,
    placeholderData: keepPreviousData, // digitar não pisca o skeleton a cada letra
  });
  // sem rede, o resultado guardado é de outro texto: não vale como resposta deste
  const data = !online && result.isPlaceholderData ? undefined : result.data;
  return {
    results: data?.items ?? [],
    status: statusOf(data !== undefined, result.isError, online),
    retry: () => void result.refetch(),
  } as const;
}

export function usePublicProfile(userId: string) {
  const { http } = useServices();
  const online = useOnline();
  const result = useQuery(profileQuery(http, userId));
  return {
    profile: result.data,
    status: statusOf(result.data !== undefined, result.isError, online),
    retry: () => void result.refetch(),
  } as const;
}

export function useFollowList(userId: string | null, list: FollowList) {
  const { http } = useServices();
  const online = useOnline();
  const result = useQuery(followListQuery(http, userId, list));
  return {
    people: result.data?.items ?? [],
    total: result.data?.total,
    status: statusOf(result.data !== undefined, result.isError, online),
    retry: () => void result.refetch(),
  } as const;
}

/** Seguir e deixar de seguir: muda na hora e volta se o servidor recusar. Vale o servidor. */
export function useFollow() {
  const { http } = useServices();
  const queryClient = useQueryClient();
  const patch = (userId: string, follow: boolean) =>
    queryClient.setQueriesData<PublicProfile | UsersPage>({ queryKey: SOCIAL_KEY }, (data) =>
      applyFollow(data, userId, follow),
    );
  const mutation = useMutation({
    mutationKey: SOCIAL_KEY,
    scope: { id: 'follow' }, // um pedido por vez: o último toque é o que fica
    mutationFn: ({ userId, follow }: { userId: string; follow: boolean }) =>
      setFollow(http, userId, follow),
    onMutate: async ({ userId, follow }) => {
      await queryClient.cancelQueries({ queryKey: SOCIAL_KEY });
      patch(userId, follow);
    },
    onError: (_error, { userId, follow }) => {
      patch(userId, !follow);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SOCIAL_KEY }),
  });
  return {
    toggle: (userId: string, follow: boolean) => mutation.mutate({ userId, follow }),
    failed: mutation.isError,
  };
}
