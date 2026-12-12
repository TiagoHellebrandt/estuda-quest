import { levelFromXp, OUTFITS, unlockedItems } from '@/domain/level';
import { Avatar } from '@/domain/schemas';
import { computeStreak } from '@/domain/streak';
import { addDays, toSpDay } from '@/domain/time';

import type { MockUser } from '../db';
import type { MockCore } from '../index';
import { publicUser } from './auth';
import { fail, invalid, ok, type MockResult } from './result';

export const FREEMIUM_HINTS_PER_DAY = 3;

export const serverDay = (core: MockCore) => toSpDay(core.clock.iso());

/** Estatísticas do dia de São Paulo; zeram quando o dia muda. */
export function todayOf(user: MockUser, day: string) {
  if (user.today.day !== day) {
    user.today = { day, answered: 0, correct: 0, fastCorrect: 0, blocksCompleted: 0 };
  }
  return user.today;
}

export function hintQuota(core: MockCore, user: MockUser) {
  const day = serverDay(core);
  return {
    used: user.hintsUsed.get(day) ?? 0,
    limit: user.plan === 'premium' ? null : FREEMIUM_HINTS_PER_DAY,
    resetsAt: `${addDays(day, 1)}T03:00:00.000Z`, // meia-noite de São Paulo
  };
}

export function progressOf(core: MockCore, user: MockUser) {
  const day = serverDay(core);
  const level = levelFromXp(user.xp);
  return {
    totalPoints: user.totalPoints,
    weekPoints: user.weekPoints,
    questionsAnswered: user.questionsAnswered,
    blocksCompleted: user.blocksCompleted,
    streak: computeStreak(user.activeDays, day),
    achievements: user.achievements,
    xp: user.xp,
    level,
    unlockedItemIds: unlockedItems(level, OUTFITS),
    today: { ...todayOf(user, day) },
  };
}

export const me = (core: MockCore, user: MockUser): MockResult =>
  ok({
    user: publicUser(user),
    progress: progressOf(core, user),
    hintQuota: hintQuota(core, user),
    serverTime: core.clock.iso(),
  });

export const flags = (core: MockCore): MockResult => ok(core.flags);

export function putAvatar(core: MockCore, user: MockUser, raw: unknown): MockResult {
  const parsed = Avatar.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error);
  const unlocked = new Set(unlockedItems(levelFromXp(user.xp), OUTFITS));
  const locked = parsed.data.equippedItemIds.filter((id) => !unlocked.has(id));
  if (locked.length > 0) {
    return fail(422, 'ITEM_LOCKED', 'Essa roupa ainda está bloqueada', {
      equippedItemIds: locked.map((id) => `bloqueada: ${id}`),
    });
  }
  user.avatar = parsed.data;
  return ok(publicUser(user));
}
