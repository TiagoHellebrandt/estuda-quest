import { DEFAULT_MISSIONS, OUTFIT_NAMES } from '@/content/pt-BR';
import { OUTFITS } from '@/domain/level';
import { Block, HINT_MAX_CHARS, Mission, MissionsToday, Question } from '@/domain/schemas';

import { createData } from './data';

const data = createData();
const questions = data.blocks.flatMap((b) => b.questions);
const TIME = { easy: 45, medium: 60, hard: 90 } as const;
const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

describe('dados do mock', () => {
  it('tem pelo menos 6 blocos, numerados em ordem, e todos passam no schema', () => {
    expect(data.blocks.length).toBeGreaterThanOrEqual(6);
    expect(data.blocks.map((b) => b.index)).toEqual(data.blocks.map((_, i) => i + 1));
    for (const block of data.blocks) expect(Block.safeParse(block).success).toBe(true);
  });

  it('toda questão passa no schema e o tempo vem da dificuldade', () => {
    for (const question of questions) {
      expect(Question.safeParse(question).success).toBe(true);
      expect(question.timeLimitSec).toBe(TIME[question.difficulty]);
    }
    expect(new Set(questions.map((q) => q.difficulty))).toEqual(
      new Set(['easy', 'medium', 'hard']),
    );
  });

  it('não é o texto provisório da F03-T02', () => {
    expect(questions.some((q) => q.statement.startsWith('Questão de exemplo'))).toBe(false);
  });

  it('o gabarito não fica sempre na mesma letra', () => {
    const letters = questions.map(
      (q) => q.alternatives.find((a) => a.id === q.correctAlternativeId)?.label,
    );
    expect(new Set(letters).size).toBeGreaterThanOrEqual(3);
  });

  it('toda alternativa errada tem dica, e a dica não entrega a resposta', () => {
    for (const question of questions) {
      const correct = question.alternatives.find((a) => a.id === question.correctAlternativeId)!;
      for (const alternative of question.alternatives) {
        if (alternative.id === correct.id) continue;
        const hint = data.hintFor(question.id, alternative.id);
        expect(hint.length).toBeGreaterThan(20);
        expect(hint.length).toBeLessThanOrEqual(HINT_MAX_CHARS);
        expect(normalize(hint)).not.toContain(normalize(correct.text));
        expect(hint).not.toMatch(new RegExp(`\\b(letra|alternativa) ${correct.label}\\b`, 'i'));
      }
    }
  });

  it('as dicas não se repetem entre alternativas da mesma questão', () => {
    for (const question of questions) {
      const wrong = question.alternatives.filter((a) => a.id !== question.correctAlternativeId);
      const hints = wrong.map((a) => data.hintFor(question.id, a.id));
      expect(new Set(hints).size).toBe(hints.length);
    }
  });
});

describe('conteúdo fixo do app', () => {
  it('as 3 missões padrão passam no schema, sem id repetido', () => {
    expect(DEFAULT_MISSIONS).toHaveLength(3);
    for (const mission of DEFAULT_MISSIONS) expect(Mission.safeParse(mission).success).toBe(true);
    expect(MissionsToday.safeParse({ day: '2026-12-12', missions: DEFAULT_MISSIONS }).success).toBe(
      true,
    );
  });

  it('toda roupa do catálogo tem nome', () => {
    for (const outfit of OUTFITS) expect(OUTFIT_NAMES[outfit.id]?.length).toBeGreaterThan(2);
  });
});
