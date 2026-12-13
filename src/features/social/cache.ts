import type { PublicProfile, UsersPage } from '@/domain/schemas';

type SocialData = PublicProfile | UsersPage;

/** O cache social com o "seguir" já aplicado: linhas das listas e o perfil (com o contador). */
export function applyFollow(
  data: SocialData | undefined,
  userId: string,
  follow: boolean,
): SocialData | undefined {
  if (!data) return data;
  if ('items' in data) {
    return {
      ...data,
      items: data.items.map((u) => (u.id === userId ? { ...u, following: follow } : u)),
    };
  }
  if (data.id !== userId || data.following === follow) return data;
  return { ...data, following: follow, followers: Math.max(0, data.followers + (follow ? 1 : -1)) };
}
