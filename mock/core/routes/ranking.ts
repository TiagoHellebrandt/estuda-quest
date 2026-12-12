import { compareRanking } from '@/domain/ranking';
import { RankingQuery, type RankingItem } from '@/domain/schemas';
import { addDays, weekStart } from '@/domain/time';

import type { MockUser } from '../db';
import type { MockCore } from '../index';
import { serverDay } from './progress';
import { invalid, ok, type MockResult } from './result';

const toItem = (user: MockUser): RankingItem => ({
  position: 1,
  userId: user.id,
  displayName: user.displayName,
  avatar: user.avatar,
  weekPoints: user.weekPoints,
  reachedAt: user.reachedAt,
});

export function standings(core: MockCore): RankingItem[] {
  return core.db
    .users()
    .filter((u) => u.weekPoints > 0)
    .map(toItem)
    .sort(compareRanking)
    .map((item, index) => ({ ...item, position: index + 1 }));
}

export function ranking(core: MockCore, user: MockUser, params: URLSearchParams): MockResult {
  const parsed = RankingQuery.safeParse({
    page: params.get('page') ?? undefined,
    perPage: params.get('perPage') ?? undefined,
  });
  if (!parsed.success) return invalid(parsed.error);
  const { page, perPage } = parsed.data;
  const all = standings(core);
  const monday = weekStart(serverDay(core));
  return ok({
    week: {
      startsAt: `${monday}T03:00:00.000Z`,
      endsAt: `${addDays(monday, 7)}T02:59:59.000Z`,
    },
    page,
    perPage,
    total: all.length,
    items: all.slice((page - 1) * perPage, page * perPage),
    me: all.find((item) => item.userId === user.id) ?? null,
  });
}
