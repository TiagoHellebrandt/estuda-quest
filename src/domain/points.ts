import type { Points } from './schemas';

export const BASE_POINTS = 10;
export const SPEED_BONUS = 5;
export const SPEED_LIMIT_MS = 30_000; // "menos de 30 s" é estrito
export const STREAK_MULTIPLIER = 1.2;

export type PointsInput = {
  correct: boolean;
  elapsedMs: number;
  timeLimitMs: number;
  streakActive: boolean;
  leftApp: boolean;
};

const NO_POINTS: Points = { base: 0, speedBonus: 0, multiplier: 1, total: 0 };

// O mesmo cálculo serve ao otimista do app e ao mock do servidor.
export function calculatePoints(input: PointsInput): Points {
  const timedOut = input.elapsedMs >= input.timeLimitMs; // timer zerou: conta como errada
  if (!input.correct || timedOut) return NO_POINTS;
  const speedBonus = input.elapsedMs < SPEED_LIMIT_MS && !input.leftApp ? SPEED_BONUS : 0;
  const multiplier = input.streakActive ? STREAK_MULTIPLIER : 1;
  return {
    base: BASE_POINTS,
    speedBonus,
    multiplier,
    total: Math.round((BASE_POINTS + speedBonus) * multiplier),
  };
}

// O servidor aceita o tempo do celular só até o limite do timer da questão.
export const clampElapsedMs = (clientMs: number, timeLimitMs: number): number =>
  Math.min(Math.max(clientMs, 0), timeLimitMs);
