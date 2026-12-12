import type { Block, Difficulty, Subject } from '@/domain/schemas';

import { createRng } from './rng';

// Dados provisórios: a F03-T06 troca por blocos com conteúdo real e uma dica por alternativa errada.
const TIME_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 45, medium: 60, hard: 90 };
const SUBJECTS: Subject[] = ['quimica', 'fisica', 'matematica', 'biologia'];

export type MockData = {
  blocks: readonly Block[];
  hintFor: (questionId: string, alternativeId: string) => string;
};

export function createData(): MockData {
  const rng = createRng(1);
  const blocks: Block[] = SUBJECTS.map((subject, b) => ({
    id: rng.uuid(),
    index: b + 1,
    subject,
    questions: [0, 1, 2, 3, 4].map((q) => {
      const difficulty = (['easy', 'medium', 'hard'] as const)[q % 3];
      const alternatives = (['A', 'B', 'C', 'D'] as const).map((label) => ({
        id: `b${b + 1}q${q + 1}${label}`,
        label,
        text: `Alternativa ${label}`,
      }));
      return {
        id: rng.uuid(),
        subject,
        statement: `Questão de exemplo ${q + 1} do bloco ${b + 1}`,
        alternatives,
        correctAlternativeId: alternatives[1].id,
        difficulty,
        timeLimitSec: TIME_BY_DIFFICULTY[difficulty],
      };
    }),
  }));
  return { blocks, hintFor: () => 'Releia o enunciado com calma e confira cada alternativa.' };
}
