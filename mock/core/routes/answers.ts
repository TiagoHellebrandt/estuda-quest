import { newAchievements } from '@/domain/achievements';
import { calculatePoints, clampElapsedMs } from '@/domain/points';
import { AnswerRequest, type AnswerResponse } from '@/domain/schemas';
import { computeStreak, resolveAnswerInstant } from '@/domain/streak';
import { toSpDay, weekStart } from '@/domain/time';

import type { MockUser } from '../db';
import { fireOnce, type MockCore } from '../index';
import { todayOf } from './progress';
import { fail, invalid, ok, type MockResult } from './result';

const XP_PER_CORRECT = 10;

export function nextBlock(core: MockCore, user: MockUser, afterBlockId: string | null): MockResult {
  const { blocks } = core.data;
  const afterIndex = afterBlockId
    ? (blocks.find((b) => b.id === afterBlockId)?.index ?? 0)
    : user.blocksCompleted;
  const block = blocks.find((b) => b.index === afterIndex + 1);
  return block ? ok(block) : fail(404, 'NO_MORE_BLOCKS', 'Você abriu todos os baús');
}

function findQuestion(core: MockCore, blockId: string, questionId: string) {
  const block = core.data.blocks.find((b) => b.id === blockId);
  return block?.questions.find((q) => q.id === questionId);
}

/** Grava a resposta e devolve o resultado. O mesmo answerId nunca soma de novo. */
export function answer(core: MockCore, user: MockUser, raw: unknown): MockResult {
  const parsed = AnswerRequest.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error);
  const req = parsed.data;

  const stored = core.db.answers.get(req.answerId);
  if (stored) {
    const same =
      stored.request.questionId === req.questionId &&
      stored.request.alternativeId === req.alternativeId;
    if (!same) return fail(409, 'ANSWER_CONFLICT', 'Resposta repetida com outra alternativa');
    return ok({ ...stored.response, replayed: true });
  }

  const question = findQuestion(core, req.blockId, req.questionId);
  if (!question) {
    return fail(422, 'VALIDATION_ERROR', 'Questão fora do bloco', { questionId: ['não existe'] });
  }

  // falha do PDF: o token vence na 3ª resposta do bloco
  const progress = user.blockProgress.get(req.blockId);
  const isThird = progress?.answered.size === 2 && !progress.answered.has(req.questionId);
  if (isThird && fireOnce(core, 'token401')) {
    for (const session of core.db.accessTokens.values()) {
      if (session.userId === user.id) session.expiresAt = core.clock.now();
    }
    return fail(401, 'TOKEN_EXPIRED', 'Sessão expirada');
  }

  const nowIso = core.clock.iso();
  const instant = resolveAnswerInstant(req.answeredAtClient, user.lastContactAt ?? nowIso, nowIso);
  const day = toSpDay(instant);
  const timeLimitMs = question.timeLimitSec * 1000;
  const correct = req.alternativeId === question.correctAlternativeId;
  const points = calculatePoints({
    correct,
    elapsedMs: clampElapsedMs(req.elapsedMs, timeLimitMs),
    timeLimitMs,
    streakActive: computeStreak(user.activeDays, day).activeForMultiplier,
    leftApp: req.leftAppDuringQuestion,
  });

  user.activeDays.add(day);
  user.totalPoints += points.total;
  if (weekStart(day) === weekStart(toSpDay(nowIso)) && points.total > 0) {
    user.weekPoints += points.total;
    user.reachedAt = nowIso;
  }
  user.questionsAnswered += 1;
  if (correct) user.xp += XP_PER_CORRECT;
  const today = todayOf(user, day);
  today.answered += 1;
  if (points.total > 0) today.correct += 1;
  if (points.speedBonus > 0) today.fastCorrect += 1;
  trackBlock(user, req.blockId, req.questionId, points.total > 0);

  const streak = computeStreak(user.activeDays, toSpDay(nowIso));
  const unlocked = new Set(user.achievements.map((a) => a.code));
  const earned = newAchievements(
    {
      perfectBlocks: user.perfectBlocks,
      streakCurrent: streak.current,
      questionsAnswered: user.questionsAnswered,
    },
    unlocked,
  ).map((code) => ({ code, unlockedAt: nowIso }));
  user.achievements.push(...earned);

  const response: AnswerResponse = {
    answerId: req.answerId,
    replayed: false,
    correct,
    correctAlternativeId: question.correctAlternativeId,
    points,
    totals: {
      totalPoints: user.totalPoints,
      weekPoints: user.weekPoints,
      questionsAnswered: user.questionsAnswered,
    },
    streak,
    newAchievements: earned,
    serverTime: nowIso,
  };
  core.db.answers.set(req.answerId, { userId: user.id, request: req, response });
  // falha do PDF: 500 depois de gravar; o retry com o mesmo answerId recebe replayed: true
  if (core.faults.roll('answers500')) return fail(500, 'INTERNAL_ERROR', 'Erro interno');
  return ok(response);
}

function trackBlock(user: MockUser, blockId: string, questionId: string, correct: boolean) {
  const progress = user.blockProgress.get(blockId) ?? { answered: new Set<string>(), correct: 0 };
  user.blockProgress.set(blockId, progress);
  if (progress.answered.has(questionId)) return;
  progress.answered.add(questionId);
  if (correct) progress.correct += 1;
  if (progress.answered.size === 5) {
    user.blocksCompleted += 1;
    user.today.blocksCompleted += 1;
    if (progress.correct === 5) user.perfectBlocks += 1;
  }
}
