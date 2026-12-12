import { calculatePoints, clampElapsedMs } from './points';
import type { Block, Points } from './schemas';

/** Uma resposta do bloco, decidida na hora pelo gabarito que veio com ele (funciona offline). */
export type BlockAnswer = {
  questionId: string;
  alternativeId: string;
  correct: boolean;
  elapsedMs: number; // já cortado no limite da questão
  points: Points; // otimista, pelo mesmo núcleo do mock
};

export type BlockRunPhase = 'question' | 'feedback' | 'finished';

export type BlockRunState = {
  index: number; // questão atual, de 0 a 4
  answers: readonly BlockAnswer[];
  phase: BlockRunPhase;
};

export type AnswerInput = {
  alternativeId: string;
  elapsedMs: number;
  streakActive: boolean;
  leftApp: boolean;
};

export const startBlockRun = (): BlockRunState => ({ index: 0, answers: [], phase: 'question' });

/** Responde a questão atual. Fora da fase de questão (segundo toque), devolve o mesmo estado. */
export function answerQuestion(
  block: Block,
  state: BlockRunState,
  input: AnswerInput,
): BlockRunState {
  const question = block.questions[state.index];
  if (state.phase !== 'question' || !question) return state;
  const timeLimitMs = question.timeLimitSec * 1000;
  const elapsedMs = clampElapsedMs(input.elapsedMs, timeLimitMs);
  const timedOut = elapsedMs >= timeLimitMs; // depois do limite conta como errada
  const correct = !timedOut && input.alternativeId === question.correctAlternativeId;
  const points = calculatePoints({
    correct,
    elapsedMs,
    timeLimitMs,
    streakActive: input.streakActive,
    leftApp: input.leftApp,
  });
  const answer: BlockAnswer = {
    questionId: question.id,
    alternativeId: input.alternativeId,
    correct,
    elapsedMs,
    points,
  };
  return { ...state, answers: [...state.answers, answer], phase: 'feedback' };
}

/** Vai para a próxima questão; depois da última, o bloco termina. Sem resposta, não pula. */
export function nextQuestion(block: Block, state: BlockRunState): BlockRunState {
  if (state.phase !== 'feedback') return state;
  const next = state.index + 1;
  if (next >= block.questions.length) return { ...state, phase: 'finished' };
  return { ...state, index: next, phase: 'question' };
}
