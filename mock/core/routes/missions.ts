import { itemForLevel, levelFromXp, OUTFITS } from '@/domain/level';
import { missionProgress } from '@/domain/missions';
import { ClaimRequest, TARGET_LIMITS, type Mission, type MissionKind } from '@/domain/schemas';

import type { MockUser } from '../db';
import type { MockCore } from '../index';
import { createRng } from '../rng';
import { serverDay, todayOf } from './progress';
import { fail, invalid, ok, type MockResult } from './result';

const KINDS: MissionKind[] = [
  'ANSWER_QUESTIONS',
  'CORRECT_ANSWERS',
  'FAST_CORRECT',
  'COMPLETE_BLOCKS',
];

const TITLES: Record<MissionKind, (target: number) => string> = {
  ANSWER_QUESTIONS: (t) => `Responda ${t} questões`,
  CORRECT_ANSWERS: (t) => `Acerte ${t} questões`,
  FAST_CORRECT: (t) => `Acerte ${t} em menos de 30 s`,
  COMPLETE_BLOCKS: (t) => (t === 1 ? 'Complete 1 bloco' : `Complete ${t} blocos`),
};

const seedOf = (text: string) =>
  [...text].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261);

/** As mesmas 3 missões o dia inteiro: a "IA" do mock sorteia pela data. */
export function missionsFor(day: string): Mission[] {
  const rng = createRng(seedOf(day));
  const kinds = [...KINDS].sort(() => rng.next() - 0.5).slice(0, 3);
  return kinds.map((kind) => {
    const [min, max] = TARGET_LIMITS[kind];
    const target = Math.min(max, min + rng.between(0, 2) * (kind === 'COMPLETE_BLOCKS' ? 1 : min));
    return {
      id: `${day}-${kind.toLowerCase()}`,
      kind,
      title: TITLES[kind](target),
      target,
      rewardXp: rng.pick([40, 50, 60]),
    };
  });
}

export const missionsToday = (core: MockCore): MockResult => {
  const day = serverDay(core);
  const missions: Record<string, unknown>[] = missionsFor(day);
  if (!core.faults.roll('missionsInvalid')) return ok({ day, missions });
  // falha do PDF: a "IA" manda um campo fora do schema ou uma meta impossível
  const [first, ...rest] = missions;
  const broken = core.rng.chance(0.5)
    ? { ...first, bonusCoins: 50 }
    : { ...first, target: core.rng.pick([500, -1]) };
  return ok({ day, missions: [broken, ...rest] });
};

/** O servidor confere o progresso de novo: a IA só define a meta, nunca o XP de ninguém. */
export function claim(core: MockCore, user: MockUser, raw: unknown): MockResult {
  const parsed = ClaimRequest.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error);
  const { day, missionId } = parsed.data;
  const mission =
    day === serverDay(core) ? missionsFor(day).find((m) => m.id === missionId) : undefined;
  if (!mission) return fail(404, 'MISSION_NOT_FOUND', 'Missão não encontrada');
  const level = levelFromXp(user.xp);
  const key = `${day}:${missionId}`;
  if (user.claimed.has(key)) {
    return ok({ xpGained: 0, xp: user.xp, level, newItemId: null, alreadyClaimed: true });
  }
  if (!missionProgress(mission, todayOf(user, day)).done) {
    return fail(409, 'MISSION_NOT_DONE', 'A missão ainda não foi concluída');
  }
  user.claimed.add(key);
  user.xp += mission.rewardXp;
  const newLevel = levelFromXp(user.xp);
  return ok({
    xpGained: mission.rewardXp,
    xp: user.xp,
    level: newLevel,
    newItemId: newLevel > level ? itemForLevel(newLevel, OUTFITS) : null,
    alreadyClaimed: false,
  });
}
