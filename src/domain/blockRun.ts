import { BASE_POINTS, calculatePoints, clampElapsedMs, SPEED_BONUS } from './points';
import type { Block, Points } from './schemas';

/** Uma resposta do bloco, decidida na hora pelo gabarito que veio com ele (funciona offline). */
export type BlockAnswer = {
  questionId: string;
  alternativeId: string;
  correct: boolean;
  elapsedMs: number; // já cortado no limite da questão
  timedOut: boolean; // respondida no limite ou depois (ou sem toque)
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

/** Alternativa enviada quando o timer zera sem toque: nenhuma, e o servidor conta como errada. */
export const TIMED_OUT_ALTERNATIVE_ID = '';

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
    timedOut,
    points,
  };
  return { ...state, answers: [...state.answers, answer], phase: 'feedback' };
}

/** Timer zerado sem toque: conta como errada, com o tempo no limite. Depois do toque, nada muda. */
export function timeUp(
  block: Block,
  state: BlockRunState,
  input: Omit<AnswerInput, 'alternativeId' | 'elapsedMs'>,
): BlockRunState {
  const question = block.questions[state.index];
  if (!question) return state;
  return answerQuestion(block, state, {
    ...input,
    alternativeId: TIMED_OUT_ALTERNATIVE_ID,
    elapsedMs: question.timeLimitSec * 1000,
  });
}

/**
 * A dica se libera depois de errar ou de o tempo acabar (R10). Só diz se a questão permite a
 * dica; a cota do dia é o canRequestHint, em domain/hints.ts.
 */
export const hintUnlocked = (answer: BlockAnswer): boolean => !answer.correct;

/** Vai para a próxima questão; depois da última, o bloco termina. Sem resposta, não pula. */
export function nextQuestion(block: Block, state: BlockRunState): BlockRunState {
  if (state.phase !== 'feedback') return state;
  const next = state.index + 1;
  if (next >= block.questions.length) return { ...state, phase: 'finished' };
  return { ...state, index: next, phase: 'question' };
}

/** Resumo para a tela de resultado (S10): acertos e pontos otimistas do bloco. */
export type BlockSummary = { correct: number; total: number; points: number };

export const blockSummary = (block: Block, state: BlockRunState): BlockSummary => ({
  correct: state.answers.filter((a) => a.correct).length,
  total: block.questions.length,
  points: state.answers.reduce((sum, a) => sum + a.points.total, 0),
});

/**
 * As linhas do cartão "Seus pontos" (S10): acertos × pontos por acerto, rápidas × bônus e o
 * multiplicador do streak. O total é a soma dos pontos de cada resposta, o mesmo do resumo.
 */
export type PointsBreakdown = {
  correct: number;
  perCorrect: number;
  correctPoints: number; // correct × perCorrect
  fast: number;
  perFast: number;
  fastPoints: number; // fast × perFast
  multiplier: number; // 1 sem acerto ou sem streak
  total: number;
};

export function pointsBreakdown(state: BlockRunState): PointsBreakdown {
  const right = state.answers.filter((a) => a.correct);
  const fast = right.filter((a) => a.points.speedBonus > 0).length;
  return {
    correct: right.length,
    perCorrect: BASE_POINTS,
    correctPoints: right.length * BASE_POINTS,
    fast,
    perFast: SPEED_BONUS,
    fastPoints: fast * SPEED_BONUS,
    multiplier: Math.max(1, ...right.map((a) => a.points.multiplier)),
    total: state.answers.reduce((sum, a) => sum + a.points.total, 0),
  };
}
