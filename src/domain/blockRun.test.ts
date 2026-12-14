import {
  answerQuestion,
  blockSummary,
  hintUnlocked,
  nextQuestion,
  pointsBreakdown,
  startBlockRun,
  TIMED_OUT_ALTERNATIVE_ID,
  timeUp,
} from './blockRun';
import type { Block } from './schemas';

const question = (n: number, difficulty: 'easy' | 'medium' | 'hard' = 'easy') => ({
  id: `3f1c2d4e-5a6b-4c7d-8e9f-00000000010${n}`,
  subject: 'matematica' as const,
  statement: `Questão ${n}`,
  alternatives: ['A', 'B', 'C', 'D'].map((label) => ({
    id: `q${n}-${label}`,
    label: label as 'A' | 'B' | 'C' | 'D',
    text: `opção ${label}`,
  })),
  correctAlternativeId: `q${n}-B`,
  difficulty,
  timeLimitSec: difficulty === 'easy' ? 45 : difficulty === 'medium' ? 60 : 90,
});
const block: Block = {
  id: '3f1c2d4e-5a6b-4c7d-8e9f-000000000002',
  index: 1,
  subject: 'matematica',
  questions: [1, 2, 3, 4, 5].map((n) => question(n)),
};
const fast = { elapsedMs: 12_000, streakActive: false, leftApp: false };

describe('blockRun', () => {
  it('começa na primeira questão', () => {
    expect(startBlockRun()).toEqual({ index: 0, answers: [], phase: 'question' });
  });

  it('a resposta vira certa ou errada pelo gabarito do bloco, com os pontos do núcleo', () => {
    const right = answerQuestion(block, startBlockRun(), { alternativeId: 'q1-B', ...fast });
    expect(right.phase).toBe('feedback');
    expect(right.answers[0]).toMatchObject({ questionId: block.questions[0].id, correct: true });
    expect(right.answers[0].points.total).toBe(15);

    const wrong = answerQuestion(block, startBlockRun(), { alternativeId: 'q1-C', ...fast });
    expect(wrong.answers[0]).toMatchObject({ correct: false, alternativeId: 'q1-C' });
    expect(wrong.answers[0].points.total).toBe(0);
  });

  it('o segundo toque na mesma questão não muda nada', () => {
    const once = answerQuestion(block, startBlockRun(), { alternativeId: 'q1-B', ...fast });
    expect(answerQuestion(block, once, { alternativeId: 'q1-C', ...fast })).toBe(once);
  });

  it('o tempo da questão é cortado no limite dela', () => {
    const late = answerQuestion(block, startBlockRun(), {
      alternativeId: 'q1-B',
      elapsedMs: 50_000,
      streakActive: false,
      leftApp: false,
    });
    expect(late.answers[0]).toMatchObject({ elapsedMs: 45_000, correct: false });
  });

  it('próxima avança e, depois da quinta, termina', () => {
    let state = startBlockRun();
    for (let i = 0; i < 5; i += 1) {
      state = answerQuestion(block, state, { alternativeId: `q${i + 1}-B`, ...fast });
      state = nextQuestion(block, state);
    }
    expect(state.phase).toBe('finished');
    expect(state.answers).toHaveLength(5);
  });

  it('próxima sem ter respondido não pula a questão', () => {
    const state = startBlockRun();
    expect(nextQuestion(block, state)).toBe(state);
  });

  it('timer zerado: conta como errada, sem pontos, com o tempo no limite e a dica liberada', () => {
    const state = timeUp(block, startBlockRun(), { streakActive: true, leftApp: false });
    expect(state.phase).toBe('feedback');
    expect(state.answers[0]).toMatchObject({
      questionId: block.questions[0].id,
      alternativeId: TIMED_OUT_ALTERNATIVE_ID,
      correct: false,
      timedOut: true,
      elapsedMs: 45_000,
    });
    expect(state.answers[0].points.total).toBe(0);
    expect(hintUnlocked(state.answers[0])).toBe(true);
  });

  it('timer zerado depois do toque não muda a resposta dada', () => {
    const once = answerQuestion(block, startBlockRun(), { alternativeId: 'q1-B', ...fast });
    expect(timeUp(block, once, { streakActive: false, leftApp: false })).toBe(once);
    expect(once.answers[0].timedOut).toBe(false);
    expect(hintUnlocked(once.answers[0])).toBe(false);
  });

  it('o resumo do bloco soma os acertos e os pontos otimistas das respostas', () => {
    let state = startBlockRun();
    const picks = ['q1-B', 'q2-A', 'q3-B', 'q4-B', 'q5-C']; // 3 certas
    picks.forEach((alternativeId) => {
      state = answerQuestion(block, state, { alternativeId, ...fast });
      state = nextQuestion(block, state);
    });
    expect(state.phase).toBe('finished');
    expect(blockSummary(block, state)).toEqual({ correct: 3, total: 5, points: 45 });
  });

  it('resumo antes de responder: zero de cinco, zero ponto', () => {
    expect(blockSummary(block, startBlockRun())).toEqual({ correct: 0, total: 5, points: 0 });
  });
  it('o detalhe dos pontos do bloco (S10) sai das respostas: acertos, rápidas e streak', () => {
    let state = startBlockRun();
    const answers = [
      { alternativeId: 'q1-B', elapsedMs: 12_000 }, // certa e rápida
      { alternativeId: 'q2-B', elapsedMs: 12_000 }, // certa e rápida
      { alternativeId: 'q3-B', elapsedMs: 12_000 }, // certa e rápida
      { alternativeId: 'q4-B', elapsedMs: 40_000 }, // certa, sem bônus
      { alternativeId: 'q5-B', elapsedMs: 40_000 }, // certa, sem bônus
    ];
    answers.forEach((a) => {
      state = answerQuestion(block, state, { ...a, streakActive: true, leftApp: false });
      state = nextQuestion(block, state);
    });
    expect(pointsBreakdown(state)).toEqual({
      correct: 5,
      perCorrect: 10,
      correctPoints: 50,
      fast: 3,
      perFast: 5,
      fastPoints: 15,
      multiplier: 1.2,
      total: 78,
    });
  });

  it('sem acerto, o detalhe fica zerado e sem multiplicador', () => {
    let state = startBlockRun();
    state = answerQuestion(block, state, { alternativeId: 'q1-A', ...fast, streakActive: true });
    expect(pointsBreakdown(state)).toEqual({
      correct: 0,
      perCorrect: 10,
      correctPoints: 0,
      fast: 0,
      perFast: 5,
      fastPoints: 0,
      multiplier: 1,
      total: 0,
    });
  });
});
