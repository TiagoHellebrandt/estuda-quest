import { levelFromXp } from '@/domain/level';
import { RankingQuery } from '@/domain/schemas';
import { computeStreak } from '@/domain/streak';

import type { MockUser } from '../db';
import type { MockCore } from '../index';
import { serverDay } from './progress';
import { fail, invalid, ok, type MockResult } from './result';

// Extra P2. O perfil público mostra só nome, personagem, nível, pontos da semana, streak e selos.
const summary = (me: MockUser, user: MockUser) => ({
  id: user.id,
  displayName: user.displayName,
  avatar: user.avatar,
  level: levelFromXp(user.xp),
  following: me.following.has(user.id),
});

const followersOf = (core: MockCore, id: string) =>
  core.db.users().filter((u) => u.following.has(id));

function page(me: MockUser, list: MockUser[], params: URLSearchParams): MockResult {
  const parsed = RankingQuery.safeParse({
    page: params.get('page') ?? undefined,
    perPage: params.get('perPage') ?? undefined,
  });
  if (!parsed.success) return invalid(parsed.error);
  const { page: current, perPage } = parsed.data;
  return ok({
    page: current,
    perPage,
    total: list.length,
    items: list.slice((current - 1) * perPage, current * perPage).map((u) => summary(me, u)),
  });
}

export function searchUsers(core: MockCore, me: MockUser, params: URLSearchParams): MockResult {
  const query = (params.get('query') ?? '').trim().toLowerCase();
  const found = core.db
    .users()
    .filter((u) => u.id !== me.id && u.displayName.toLowerCase().includes(query));
  return page(me, found, params);
}

export function profile(core: MockCore, me: MockUser, id: string): MockResult {
  const user = core.db.findUser(id);
  if (!user) return fail(404, 'USER_NOT_FOUND', 'Aluno não encontrado');
  return ok({
    ...summary(me, user),
    weekPoints: user.weekPoints,
    streakCurrent: computeStreak(user.activeDays, serverDay(core)).current,
    achievements: user.achievements,
    followers: followersOf(core, user.id).length,
    followingCount: user.following.size,
  });
}

export function setFollow(core: MockCore, me: MockUser, id: string, follow: boolean): MockResult {
  if (!core.db.findUser(id) || id === me.id)
    return fail(404, 'USER_NOT_FOUND', 'Aluno não encontrado');
  if (follow) me.following.add(id);
  else me.following.delete(id);
  return ok({ following: follow });
}

/** Seguidores ou seguindo de um aluno: id é o do próprio em /me/... */
export function followList(
  core: MockCore,
  me: MockUser,
  id: string,
  list: 'followers' | 'following',
  params: URLSearchParams,
): MockResult {
  const user = core.db.findUser(id);
  if (!user) return fail(404, 'USER_NOT_FOUND', 'Aluno não encontrado');
  const users =
    list === 'followers'
      ? followersOf(core, id)
      : core.db.users().filter((u) => user.following.has(u.id));
  return page(me, users, params);
}
