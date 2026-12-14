// Formas das telas sociais. O contrato lista as 4 rotas sociais sem schema de resposta;
// estes tipos seguem o RankingItem (apelido e personagem, sem foto, como manda o ADR) e
// passam a vir do z.infer quando o domínio publicar os schemas.

export type AvatarLook = { skinTone: number; hairStyle: number; hairColor: number };

export type AchievementCode = 'FIRST_PERFECT_BLOCK' | 'STREAK_7' | 'QUESTIONS_100';

export const ACHIEVEMENTS: readonly AchievementCode[] = [
  'FIRST_PERFECT_BLOCK',
  'STREAK_7',
  'QUESTIONS_100',
];

export type StudentSummary = {
  id: string;
  displayName: string;
  avatar: AvatarLook;
  level: number;
  following: boolean;
};

export type PublicProfile = StudentSummary & {
  weekPoints: number;
  streakCurrent: number;
  achievements: readonly AchievementCode[];
  followers: number;
  followingCount: number;
};

export type FollowTab = 'followers' | 'following';
