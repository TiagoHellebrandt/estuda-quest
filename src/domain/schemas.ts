import { z } from 'zod';

// Contrato da API (docs/DATA-API.md). Os tipos saem do z.infer de cada schema.

export const IsoUtc = z.iso.datetime(); // só aceita UTC com Z
export const LocalDay = z.iso.date(); // '2026-12-11', dia em São Paulo
export const Id = z.uuid();

export const ApiError = z.object({
  code: z.string().regex(/^[A-Z_]+$/),
  message: z.string().max(200),
  fields: z.record(z.string(), z.array(z.string())).default({}),
});
export type ApiError = z.infer<typeof ApiError>;

// usuário e sessão
export const Plan = z.enum(['freemium', 'premium']);
export type Plan = z.infer<typeof Plan>;
export const Subject = z.enum(['quimica', 'fisica', 'matematica', 'biologia', 'portugues']);
export type Subject = z.infer<typeof Subject>;

export const Avatar = z.object({
  skinTone: z.int().min(0).max(5),
  hairStyle: z.int().min(0).max(7),
  hairColor: z.int().min(0).max(5),
  equippedItemIds: z.array(z.string()).max(4),
});
export type Avatar = z.infer<typeof Avatar>;

export const User = z.object({
  id: Id,
  displayName: z.string().min(2).max(30),
  avatar: Avatar,
  plan: Plan,
});
export type User = z.infer<typeof User>;

export const Tokens = z.object({
  accessToken: z.string().min(20),
  accessTokenExpiresAt: IsoUtc, // emitido com 1 h
  refreshToken: z.string().min(20),
});
export type Tokens = z.infer<typeof Tokens>;

export const LoginRequest = z.object({ email: z.email(), password: z.string().min(8) });
export type LoginRequest = z.infer<typeof LoginRequest>;
export const LoginResponse = Tokens.extend({ user: User });
export type LoginResponse = z.infer<typeof LoginResponse>;
export const RefreshRequest = z.object({ refreshToken: z.string() });
export type RefreshRequest = z.infer<typeof RefreshRequest>;

// bloco e questões
export const Alternative = z.object({
  id: z.string(),
  label: z.enum(['A', 'B', 'C', 'D', 'E']),
  text: z.string().min(1).max(500),
});
export type Alternative = z.infer<typeof Alternative>;

export const Difficulty = z.enum(['easy', 'medium', 'hard']); // aprovado em 12/12
export type Difficulty = z.infer<typeof Difficulty>;

export const Question = z
  .object({
    id: Id,
    subject: Subject,
    statement: z.string().min(1).max(1500),
    alternatives: z.array(Alternative).min(4).max(5),
    correctAlternativeId: z.string(),
    difficulty: Difficulty,
    timeLimitSec: z.int().min(15).max(300), // 45, 60 ou 90 s pela dificuldade
  })
  .refine((q) => q.alternatives.some((a) => a.id === q.correctAlternativeId), {
    message: 'gabarito fora das alternativas',
  });
export type Question = z.infer<typeof Question>;

export const Block = z.object({
  id: Id,
  index: z.int().min(1), // número do baú no mapa
  subject: Subject,
  questions: z.array(Question).length(5),
});
export type Block = z.infer<typeof Block>;

// progresso
export const Points = z.object({
  base: z.int(), // 0 ou 10
  speedBonus: z.int(), // 0 ou 5
  multiplier: z.number(), // 1 ou 1.2
  total: z.int().min(0),
});
export type Points = z.infer<typeof Points>;

export const Streak = z.object({
  current: z.int().min(0),
  todayCounted: z.boolean(),
  activeForMultiplier: z.boolean(),
});
export type Streak = z.infer<typeof Streak>;

export const AchievementCode = z.enum(['FIRST_PERFECT_BLOCK', 'STREAK_7', 'QUESTIONS_100']);
export type AchievementCode = z.infer<typeof AchievementCode>;
export const Achievement = z.object({ code: AchievementCode, unlockedAt: IsoUtc });
export type Achievement = z.infer<typeof Achievement>;

export const HintQuota = z.object({
  used: z.int().min(0),
  limit: z.int().positive().nullable(), // null = Premium, sem limite
  resetsAt: IsoUtc, // meia-noite de São Paulo, em UTC
});
export type HintQuota = z.infer<typeof HintQuota>;

export const TodayStats = z.object({
  day: LocalDay,
  answered: z.int().min(0),
  correct: z.int().min(0),
  fastCorrect: z.int().min(0),
  blocksCompleted: z.int().min(0),
});
export type TodayStats = z.infer<typeof TodayStats>;

export const Progress = z.object({
  totalPoints: z.int().min(0),
  weekPoints: z.int().min(0),
  questionsAnswered: z.int().min(0),
  blocksCompleted: z.int().min(0), // define quais baús do mapa estão abertos
  streak: Streak,
  achievements: z.array(Achievement),
  xp: z.int().min(0),
  level: z.int().min(1),
  unlockedItemIds: z.array(z.string()),
  today: TodayStats,
});
export type Progress = z.infer<typeof Progress>;

export const Flags = z.object({ gamification: z.boolean() });
export type Flags = z.infer<typeof Flags>;

export const MeResponse = z.object({
  user: User,
  progress: Progress,
  hintQuota: HintQuota,
  serverTime: IsoUtc,
});
export type MeResponse = z.infer<typeof MeResponse>;

// respostas
export const AnswerRequest = z.object({
  answerId: z.uuidv4(), // chave de idempotência, gerada no aparelho
  blockId: Id,
  questionId: Id,
  alternativeId: z.string(),
  elapsedMs: z.int().min(0).max(300_000), // relógio monótono do app
  answeredAtClient: IsoUtc, // só uma pista: o servidor limita
  leftAppDuringQuestion: z.boolean().default(false),
});
export type AnswerRequest = z.infer<typeof AnswerRequest>;

export const Totals = z.object({
  totalPoints: z.int().min(0),
  weekPoints: z.int().min(0),
  questionsAnswered: z.int().min(0), // também serve de versão dos totais
});
export type Totals = z.infer<typeof Totals>;

export const AnswerResponse = z.object({
  answerId: z.uuidv4(),
  replayed: z.boolean(), // true = já estava gravada, nada somou de novo
  correct: z.boolean(),
  correctAlternativeId: z.string(),
  points: Points,
  totals: Totals,
  streak: Streak,
  newAchievements: z.array(Achievement),
  serverTime: IsoUtc,
});
export type AnswerResponse = z.infer<typeof AnswerResponse>;

// ranking
export const RankingQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(5).max(50).default(20),
});
export type RankingQuery = z.infer<typeof RankingQuery>;

export const RankingItem = z.object({
  position: z.int().min(1), // sem posição dividida
  userId: Id,
  displayName: z.string(),
  avatar: Avatar,
  weekPoints: z.int().min(0),
  reachedAt: IsoUtc, // quando chegou nesses pontos (horário do servidor)
});
export type RankingItem = z.infer<typeof RankingItem>;

export const RankingResponse = z.object({
  week: z.object({ startsAt: IsoUtc, endsAt: IsoUtc }), // segunda 00h de SP = 03:00Z
  page: z.int().min(1),
  perPage: z.int(),
  total: z.int().min(0),
  items: z.array(RankingItem).max(50),
  me: RankingItem.nullable(), // null = ainda sem pontos na semana
});
export type RankingResponse = z.infer<typeof RankingResponse>;

// dica da IA: application/x-ndjson, uma linha JSON por pedaço
export const HintRequest = z.object({
  questionId: Id,
  alternativeId: z.string(), // a alternativa errada que o aluno marcou
  answerId: z.uuidv4(), // a dica só existe depois da resposta
});
export type HintRequest = z.infer<typeof HintRequest>;

export const HINT_MAX_CHARS = 600;
export const HintChunk = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), hintId: z.string(), quota: HintQuota }),
  z.object({ type: z.literal('delta'), text: z.string().min(1).max(200) }),
  z.object({ type: z.literal('end') }),
]);
export type HintChunk = z.infer<typeof HintChunk>;

// missões: saída de IA, schema estrito com limites de negócio
export const MissionKind = z.enum([
  'ANSWER_QUESTIONS',
  'CORRECT_ANSWERS',
  'FAST_CORRECT',
  'COMPLETE_BLOCKS',
]);
export type MissionKind = z.infer<typeof MissionKind>;

export const TARGET_LIMITS = {
  ANSWER_QUESTIONS: [5, 40],
  CORRECT_ANSWERS: [3, 30],
  FAST_CORRECT: [1, 15],
  COMPLETE_BLOCKS: [1, 4],
} as const;

export const Mission = z
  .strictObject({
    id: z.string().min(1).max(40),
    kind: MissionKind,
    title: z.string().min(3).max(60),
    target: z.int(),
    rewardXp: z.int().min(10).max(100),
  })
  .refine((m) => m.target >= TARGET_LIMITS[m.kind][0] && m.target <= TARGET_LIMITS[m.kind][1], {
    message: 'meta impossível',
    path: ['target'],
  });
export type Mission = z.infer<typeof Mission>;

export const MissionsToday = z
  .strictObject({
    day: LocalDay,
    missions: z.array(Mission).length(3),
  })
  .refine((r) => new Set(r.missions.map((m) => m.id)).size === 3, {
    message: 'missões repetidas',
  });
export type MissionsToday = z.infer<typeof MissionsToday>;

export const ClaimRequest = z.object({ day: LocalDay, missionId: z.string() });
export type ClaimRequest = z.infer<typeof ClaimRequest>;
export const ClaimResponse = z.object({
  xpGained: z.int().min(0),
  xp: z.int().min(0),
  level: z.int().min(1),
  newItemId: z.string().nullable(), // roupa liberada ao subir de nível
  alreadyClaimed: z.boolean(),
});
export type ClaimResponse = z.infer<typeof ClaimResponse>;

// social (extra P2): o DATA-API lista as rotas; os schemas seguem o mesmo padrão
export const UserSummary = z.object({
  id: Id,
  displayName: z.string(),
  avatar: Avatar,
  level: z.int().min(1),
  following: z.boolean(),
});
export type UserSummary = z.infer<typeof UserSummary>;

export const UsersPage = z.object({
  page: z.int().min(1),
  perPage: z.int(),
  total: z.int().min(0),
  items: z.array(UserSummary).max(50),
});
export type UsersPage = z.infer<typeof UsersPage>;

export const PublicProfile = UserSummary.extend({
  weekPoints: z.int().min(0),
  streakCurrent: z.int().min(0),
  achievements: z.array(Achievement),
  followers: z.int().min(0),
  followingCount: z.int().min(0),
});
export type PublicProfile = z.infer<typeof PublicProfile>;

export const FollowResponse = z.object({ following: z.boolean() });
export type FollowResponse = z.infer<typeof FollowResponse>;
