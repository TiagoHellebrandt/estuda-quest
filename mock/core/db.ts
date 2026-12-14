import type { Achievement, AnswerRequest, AnswerResponse, Avatar, Plan } from '@/domain/schemas';

import type { Rng } from './rng';

export type MockUser = {
  id: string;
  email: string;
  password: string; // senha de demonstração do mock, não é segredo
  displayName: string;
  avatar: Avatar;
  plan: Plan;
  totalPoints: number;
  weekPoints: number;
  reachedAt: string;
  questionsAnswered: number;
  blocksCompleted: number;
  perfectBlocks: number;
  xp: number;
  activeDays: Set<string>; // dias de São Paulo com resposta
  achievements: Achievement[];
  hintsUsed: Map<string, number>; // dia → dicas usadas
  claimed: Set<string>; // `${dia}:${missionId}`
  today: {
    day: string;
    answered: number;
    correct: number;
    fastCorrect: number;
    blocksCompleted: number;
  };
  lastContactAt: string | null;
  following: Set<string>;
  blockProgress: Map<string, { answered: Set<string>; correct: number }>;
};

export type StoredAnswer = { userId: string; request: AnswerRequest; response: AnswerResponse };

export type Db = {
  users: () => MockUser[];
  findUser: (id: string) => MockUser | undefined;
  findUserByEmail: (email: string) => MockUser | undefined;
  answers: Map<string, StoredAnswer>;
  accessTokens: Map<string, { userId: string; expiresAt: number }>;
  refreshTokens: Map<string, string>; // refresh → userId
};

export const DEMO_EMAIL = 'aluno@estudaquest.test';
export const DEMO_PREMIUM_EMAIL = 'premium@estudaquest.test';
export const DEMO_PASSWORD = 'estuda123';
/** A senha do "Exemplo: senha errada" do Entrar: qualquer uma diferente da DEMO_PASSWORD. */
export const DEMO_WRONG_PASSWORD = 'senhaerrada';

const FIRST_NAMES = [
  'Ana',
  'Bruno',
  'Carla',
  'Diego',
  'Elisa',
  'Felipe',
  'Gabi',
  'Heitor',
  'Isa',
  'João',
  'Karen',
  'Lucas',
  'Marina',
  'Nina',
  'Otávio',
  'Paula',
  'Rafa',
  'Sofia',
  'Tiago',
  'Vitor',
];
const INITIALS = 'ABCDEFGHIJLMNOPRSTV';
const WEEK_START = '2026-12-07T03:00:00.000Z'; // segunda 00h em São Paulo

function newUser(rng: Rng, email: string, displayName: string, plan: Plan): MockUser {
  return {
    id: rng.uuid(),
    email,
    password: DEMO_PASSWORD,
    displayName,
    avatar: {
      skinTone: rng.between(0, 5),
      hairStyle: rng.between(0, 7),
      hairColor: rng.between(0, 5),
      equippedItemIds: [],
    },
    plan,
    totalPoints: 0,
    weekPoints: 0,
    reachedAt: WEEK_START,
    questionsAnswered: 0,
    blocksCompleted: 0,
    perfectBlocks: 0,
    xp: 0,
    activeDays: new Set(),
    achievements: [],
    hintsUsed: new Map(),
    claimed: new Set(),
    today: { day: '', answered: 0, correct: 0, fastCorrect: 0, blocksCompleted: 0 },
    lastContactAt: null,
    following: new Set(),
    blockProgress: new Map(),
  };
}

export function createDb(rng: Rng): Db {
  const list: MockUser[] = [
    newUser(rng, DEMO_EMAIL, 'Você', 'freemium'),
    newUser(rng, DEMO_PREMIUM_EMAIL, 'Aluno Premium', 'premium'),
  ];
  for (let i = 0; i < 40; i++) {
    const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${INITIALS[rng.between(0, INITIALS.length - 1)]}.`;
    const user = newUser(rng, `aluno${i + 1}@estudaquest.test`, name, 'freemium');
    user.weekPoints = rng.between(0, 30) * 6; // múltiplos de 6 garantem empates
    user.totalPoints = user.weekPoints + rng.between(0, 50) * 10;
    // metade dos empatados chega no mesmo instante, para o desempate pelo id aparecer
    user.reachedAt = new Date(Date.parse(WEEK_START) + rng.between(0, 4) * 3_600_000).toISOString();
    list.push(user);
  }
  const byId = new Map(list.map((u) => [u.id, u]));
  return {
    users: () => list,
    findUser: (id) => byId.get(id),
    findUserByEmail: (email) => list.find((u) => u.email === email.toLowerCase()),
    answers: new Map(),
    accessTokens: new Map(),
    refreshTokens: new Map(),
  };
}
