import { FollowResponse, PublicProfile, UsersPage } from '@/domain/schemas';

import type { HttpClient } from './httpClient';

/** Tudo que é social fica sob esta chave; nada dela vai para o disco. */
export const SOCIAL_KEY = ['social'] as const;

export type FollowList = 'followers' | 'following';

/** Uma página só, a maior que o contrato aceita: as telas não paginam (extra P2). */
const PAGE = 'page=1&perPage=50';

export const searchUsersQuery = (http: HttpClient, query: string) => ({
  queryKey: [...SOCIAL_KEY, 'search', query] as const,
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    http.request({
      method: 'GET',
      path: `/users?query=${encodeURIComponent(query)}&${PAGE}`,
      schema: UsersPage,
      signal,
    }),
});

export const profileQuery = (http: HttpClient, userId: string) => ({
  queryKey: [...SOCIAL_KEY, 'profile', userId] as const,
  queryFn: () =>
    http.request({
      method: 'GET',
      path: `/users/${encodeURIComponent(userId)}`,
      schema: PublicProfile,
    }),
});

/** userId null = as listas do próprio aluno (/me). */
export const followListQuery = (http: HttpClient, userId: string | null, list: FollowList) => ({
  queryKey: [...SOCIAL_KEY, 'list', userId ?? 'me', list] as const,
  queryFn: () =>
    http.request({
      method: 'GET',
      path: `${userId ? `/users/${encodeURIComponent(userId)}` : '/me'}/${list}?${PAGE}`,
      schema: UsersPage,
    }),
});

export const setFollow = (http: HttpClient, userId: string, follow: boolean) =>
  http.request({
    method: follow ? 'PUT' : 'DELETE',
    path: `/users/${encodeURIComponent(userId)}/follow`,
    schema: FollowResponse,
  });
