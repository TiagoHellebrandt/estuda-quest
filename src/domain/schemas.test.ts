import {
  AnswerRequest,
  AnswerResponse,
  ApiError,
  Avatar,
  Block,
  ClaimResponse,
  Flags,
  HintChunk,
  HintQuota,
  LoginRequest,
  LoginResponse,
  MeResponse,
  Mission,
  MissionsToday,
  Question,
  RankingQuery,
  RankingResponse,
  Tokens,
  User,
} from './schemas';

const uuid = (n: number) => `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`;
const NOW = '2026-12-12T15:00:00Z';

const avatar = { skinTone: 2, hairStyle: 3, hairColor: 1, equippedItemIds: [] };
const user = { id: uuid(1), displayName: 'Ana', avatar, plan: 'freemium' };
const tokens = {
  accessToken: 'a'.repeat(32),
  accessTokenExpiresAt: '2026-12-12T16:00:00Z',
  refreshToken: 'r'.repeat(32),
};
const question = (n: number) => ({
  id: uuid(100 + n),
  subject: 'quimica',
  statement: 'Qual é o símbolo do sódio?',
  alternatives: ['A', 'B', 'C', 'D'].map((label) => ({
    id: `q${n}-${label}`,
    label,
    text: `Alternativa ${label}`,
  })),
  correctAlternativeId: `q${n}-B`,
  difficulty: 'easy',
  timeLimitSec: 45,
});
const block = {
  id: uuid(2),
  index: 1,
  subject: 'quimica',
  questions: [1, 2, 3, 4, 5].map(question),
};
const streak = { current: 2, todayCounted: true, activeForMultiplier: true };
const quota = { used: 1, limit: 3, resetsAt: '2026-12-13T03:00:00Z' };
const progress = {
  totalPoints: 120,
  weekPoints: 40,
  questionsAnswered: 12,
  blocksCompleted: 2,
  streak,
  achievements: [{ code: 'FIRST_PERFECT_BLOCK', unlockedAt: NOW }],
  xp: 150,
  level: 1,
  unlockedItemIds: [],
  today: { day: '2026-12-12', answered: 5, correct: 4, fastCorrect: 2, blocksCompleted: 1 },
};
const rankingItem = (n: number) => ({
  position: n,
  userId: uuid(200 + n),
  displayName: `Aluno ${n}`,
  avatar,
  weekPoints: 100 - n,
  reachedAt: NOW,
});
const mission = (id: string, kind: string, target: number) => ({
  id,
  kind,
  title: 'Responda questões',
  target,
  rewardXp: 50,
});
const missionsToday = {
  day: '2026-12-12',
  missions: [
    mission('m1', 'ANSWER_QUESTIONS', 10),
    mission('m2', 'CORRECT_ANSWERS', 5),
    mission('m3', 'COMPLETE_BLOCKS', 1),
  ],
};
const answerRequest = {
  answerId: uuid(300),
  blockId: uuid(2),
  questionId: uuid(101),
  alternativeId: 'q1-B',
  elapsedMs: 12_000,
  answeredAtClient: NOW,
};

describe('schemas do contrato (DATA-API.md)', () => {
  it('ApiError aceita code em maiúsculas e põe fields vazio por padrão', () => {
    expect(ApiError.parse({ code: 'TOKEN_EXPIRED', message: 'Sessão expirou' }).fields).toEqual({});
    expect(ApiError.safeParse({ code: 'token-expired', message: 'x' }).success).toBe(false);
  });

  it('Avatar e User', () => {
    expect(Avatar.safeParse(avatar).success).toBe(true);
    expect(Avatar.safeParse({ ...avatar, skinTone: 6 }).success).toBe(false);
    expect(User.safeParse(user).success).toBe(true);
    expect(User.safeParse({ ...user, plan: 'gold' }).success).toBe(false);
  });

  it('Tokens, LoginRequest e LoginResponse', () => {
    expect(Tokens.safeParse(tokens).success).toBe(true);
    expect(
      Tokens.safeParse({ ...tokens, accessTokenExpiresAt: '2026-12-12T13:00:00-03:00' }).success,
    ).toBe(false);
    expect(
      LoginRequest.safeParse({ email: 'aluno@exemplo.test', password: '12345678' }).success,
    ).toBe(true);
    expect(LoginRequest.safeParse({ email: 'aluno', password: '123' }).success).toBe(false);
    expect(LoginResponse.safeParse({ ...tokens, user }).success).toBe(true);
  });

  it('Question traz difficulty e o gabarito precisa estar entre as alternativas', () => {
    expect(Question.safeParse(question(1)).success).toBe(true);
    const { difficulty: _ignored, ...withoutDifficulty } = question(1);
    expect(Question.safeParse(withoutDifficulty).success).toBe(false);
    expect(Question.safeParse({ ...question(1), correctAlternativeId: 'q1-Z' }).success).toBe(
      false,
    );
  });

  it('Block tem exatamente 5 questões', () => {
    expect(Block.safeParse(block).success).toBe(true);
    expect(Block.safeParse({ ...block, questions: block.questions.slice(0, 4) }).success).toBe(
      false,
    );
  });

  it('MeResponse', () => {
    const me = { user, progress, hintQuota: quota, serverTime: NOW };
    expect(MeResponse.safeParse(me).success).toBe(true);
    expect(MeResponse.safeParse({ ...me, progress: { ...progress, level: 0 } }).success).toBe(
      false,
    );
  });

  it('HintQuota aceita limit null para o Premium', () => {
    expect(HintQuota.safeParse({ ...quota, limit: null }).success).toBe(true);
    expect(HintQuota.safeParse({ ...quota, used: -1 }).success).toBe(false);
  });

  it('Flags', () => {
    expect(Flags.safeParse({ gamification: true }).success).toBe(true);
    expect(Flags.safeParse({}).success).toBe(false);
  });

  it('AnswerRequest exige uuid v4 e põe leftAppDuringQuestion false por padrão', () => {
    expect(AnswerRequest.parse(answerRequest).leftAppDuringQuestion).toBe(false);
    expect(AnswerRequest.safeParse({ ...answerRequest, answerId: 'abc' }).success).toBe(false);
    expect(AnswerRequest.safeParse({ ...answerRequest, elapsedMs: 300_001 }).success).toBe(false);
  });

  it('AnswerResponse', () => {
    const response = {
      answerId: uuid(300),
      replayed: false,
      correct: true,
      correctAlternativeId: 'q1-B',
      points: { base: 10, speedBonus: 5, multiplier: 1.2, total: 18 },
      totals: { totalPoints: 138, weekPoints: 58, questionsAnswered: 13 },
      streak,
      newAchievements: [],
      serverTime: NOW,
    };
    expect(AnswerResponse.safeParse(response).success).toBe(true);
    expect(
      AnswerResponse.safeParse({ ...response, points: { ...response.points, total: -1 } }).success,
    ).toBe(false);
  });

  it('RankingQuery recusa perPage acima de 50', () => {
    expect(RankingQuery.parse({ page: '2' })).toEqual({ page: 2, perPage: 20 });
    expect(RankingQuery.safeParse({ perPage: '51' }).success).toBe(false);
  });

  it('RankingResponse aceita me null', () => {
    const response = {
      week: { startsAt: '2026-12-07T03:00:00Z', endsAt: '2026-12-14T02:59:59Z' },
      page: 1,
      perPage: 20,
      total: 2,
      items: [rankingItem(1), rankingItem(2)],
      me: null,
    };
    expect(RankingResponse.safeParse(response).success).toBe(true);
    expect(
      RankingResponse.safeParse({ ...response, items: [{ ...rankingItem(1), position: 0 }] })
        .success,
    ).toBe(false);
  });

  it('HintChunk: start, delta e end; delta acima de 200 caracteres falha', () => {
    expect(HintChunk.safeParse({ type: 'start', hintId: 'h1', quota }).success).toBe(true);
    expect(HintChunk.safeParse({ type: 'delta', text: 'Pense na tabela.' }).success).toBe(true);
    expect(HintChunk.safeParse({ type: 'end' }).success).toBe(true);
    expect(HintChunk.safeParse({ type: 'delta', text: 'x'.repeat(201) }).success).toBe(false);
    expect(HintChunk.safeParse({ type: 'answer', text: 'B' }).success).toBe(false);
  });

  it('Mission é estrita e tem limite de meta por tipo', () => {
    expect(Mission.safeParse(mission('m1', 'ANSWER_QUESTIONS', 10)).success).toBe(true);
    expect(
      Mission.safeParse({ ...mission('m1', 'ANSWER_QUESTIONS', 10), bonusCoins: 5 }).success,
    ).toBe(false);
    expect(Mission.safeParse(mission('m1', 'ANSWER_QUESTIONS', 500)).success).toBe(false);
    expect(Mission.safeParse(mission('m1', 'COMPLETE_BLOCKS', -1)).success).toBe(false);
  });

  it('MissionsToday tem 3 missões sem id repetido e sem campo a mais', () => {
    expect(MissionsToday.safeParse(missionsToday).success).toBe(true);
    const repeated = {
      ...missionsToday,
      missions: [missionsToday.missions[0], missionsToday.missions[0], missionsToday.missions[2]],
    };
    expect(MissionsToday.safeParse(repeated).success).toBe(false);
    expect(MissionsToday.safeParse({ ...missionsToday, extra: true }).success).toBe(false);
  });

  it('ClaimResponse', () => {
    const claim = { xpGained: 50, xp: 200, level: 2, newItemId: 'outfit-1', alreadyClaimed: false };
    expect(ClaimResponse.safeParse(claim).success).toBe(true);
    expect(ClaimResponse.safeParse({ ...claim, level: 0 }).success).toBe(false);
  });
});
