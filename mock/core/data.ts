import type { Block, Difficulty } from '@/domain/schemas';

import { RAW_BLOCKS } from './questions';
import { createRng } from './rng';

const TIME_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 45, medium: 60, hard: 90 };
const LABELS = ['A', 'B', 'C', 'D', 'E'] as const;
const GENERAL_HINT =
  'Releia o enunciado com calma e veja o que cada alternativa afirma antes de escolher.';

export type MockData = {
  blocks: readonly Block[];
  /** Dica da alternativa errada; sem dica própria (tempo esgotado), uma dica geral. */
  hintFor: (questionId: string, alternativeId: string) => string;
};

export function createData(): MockData {
  const rng = createRng(1); // ids fixos entre execuções
  const hints = new Map<string, string>();
  const blocks: Block[] = RAW_BLOCKS.map((raw, b) => ({
    id: rng.uuid(),
    index: b + 1,
    subject: raw.subject,
    questions: raw.questions.map((q, n) => {
      const id = rng.uuid();
      const alternatives = q.alternatives.map((alt, i) => {
        const altId = `b${b + 1}q${n + 1}${LABELS[i]}`;
        if (alt.hint) hints.set(`${id}:${altId}`, alt.hint);
        return { id: altId, label: LABELS[i], text: alt.text };
      });
      const correct = q.alternatives.findIndex((alt) => !alt.hint);
      return {
        id,
        subject: raw.subject,
        statement: q.statement,
        alternatives,
        correctAlternativeId: alternatives[correct].id,
        difficulty: q.difficulty,
        timeLimitSec: TIME_BY_DIFFICULTY[q.difficulty],
      };
    }),
  }));
  return {
    blocks,
    hintFor: (questionId, alternativeId) =>
      hints.get(`${questionId}:${alternativeId}`) ?? GENERAL_HINT,
  };
}
