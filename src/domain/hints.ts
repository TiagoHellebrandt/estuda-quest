import type { HintQuota } from './schemas';

/** Freemium tem limite por dia; Premium vem com limit null, sem limite. */
export const canRequestHint = (quota: HintQuota): boolean =>
  quota.limit === null || quota.used < quota.limit;

/** Dicas que ainda restam hoje, ou null no Premium (sem contador). */
export const remainingHints = (quota: HintQuota): number | null =>
  quota.limit === null ? null : Math.max(quota.limit - quota.used, 0);
