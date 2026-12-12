import type { Mission } from '@/domain/schemas';

// Todo texto mostrado ao aluno fica aqui (ARCHITECTURE.md, seção 8).

/** Missões do dia quando as da IA vêm fora do schema, com meta impossível ou de outro dia. */
export const DEFAULT_MISSIONS: readonly Mission[] = [
  {
    id: 'default-answer',
    kind: 'ANSWER_QUESTIONS',
    title: 'Responda 10 questões',
    target: 10,
    rewardXp: 50,
  },
  {
    id: 'default-correct',
    kind: 'CORRECT_ANSWERS',
    title: 'Acerte 5 questões',
    target: 5,
    rewardXp: 50,
  },
  {
    id: 'default-block',
    kind: 'COMPLETE_BLOCKS',
    title: 'Complete 1 bloco',
    target: 1,
    rewardXp: 40,
  },
];

/** Nome de cada roupa do catálogo (src/domain/level.ts), uma por nível do 2 ao 8. */
export const OUTFIT_NAMES: Readonly<Record<string, string>> = {
  'outfit-1': 'Boné de estudante',
  'outfit-2': 'Óculos redondos',
  'outfit-3': 'Moletom da turma',
  'outfit-4': 'Mochila de aventura',
  'outfit-5': 'Capa de herói',
  'outfit-6': 'Jaleco de laboratório',
  'outfit-7': 'Coroa de campeão',
};
