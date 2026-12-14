import type { NavigatorScreenParams } from '@react-navigation/native';

import type { PointsBreakdown } from '@/domain/blockRun';
import type { AchievementCode, Subject } from '@/domain/schemas';

// Rotas do app. Ficam em src/lib porque as telas (features) não importam src/app.
/** As cinco abas, na ordem da barra. As telas delas navegam entre si pelo nome. */
export type TabParams = Pick<
  RootStackParams,
  'Missions' | 'Ranking' | 'Map' | 'Achievements' | 'Profile'
>;

export type RootStackParams = {
  /** A barra de abas; as outras telas abrem por cima dela. */
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  /** Conquistas (S11), aba. */
  Achievements: undefined;
  Welcome: undefined;
  /** signUpUnavailable: voltou do Criar conta, que não tem rota no contrato. */
  Login: { signUpUnavailable: boolean } | undefined;
  /** Criar conta (S03) e Recuperar senha (S04), só tela. */
  SignUp: undefined;
  RecoverPassword: undefined;
  /** Criar avatar (S05), no primeiro login do aluno no aparelho. */
  CreateAvatar: undefined;
  /** O mesmo Criar avatar, aberto pelo Editar das Configurações. */
  EditAvatar: undefined;
  Map: undefined;
  /** Bloco do baú: o que vem depois de afterBlockId (null = o próximo do aluno). */
  Block: { afterBlockId: string | null };
  /**
   * Resultado do bloco (S10): acertos e pontos otimistas; o servidor corrige o total depois.
   * answerIds: o answerId de cada resposta do bloco, para a linha do servidor (vale o servidor).
   * celebratedBefore: as conquistas já celebradas quando o bloco abriu; as que chegarem depois
   * são as novas deste bloco.
   */
  Result: {
    blockId: string;
    chest: number;
    subject: Subject;
    total: number;
    breakdown: PointsBreakdown;
    answerIds: string[];
    celebratedBefore: AchievementCode[];
  };
  /** Perfil (S15) com os selos das conquistas, o streak e o streak perdido (S16). */
  Profile: undefined;
  /** Ranking da semana (S14). */
  Ranking: undefined;
  /** Missões do dia (S12) com o resgate de XP. */
  Missions: undefined;
  /** Plano e dicas da IA (S17). */
  Plan: undefined;
  /** Pesquisar alunos (S18). */
  Search: undefined;
  /** Perfil de outro aluno (S19). */
  PublicProfile: { userId: string };
  /** Seguidores e seguindo (S20); userId null = os do próprio aluno. */
  Follows: { userId: string | null; tab: 'followers' | 'following' };
  /** Configurações (S21). */
  Settings: undefined;
  /** Notificações (S22), só tela. */
  Notifications: undefined;
  /** Porta da feature flag desligada (S23). */
  GamificationUnavailable: undefined;
  /** Painel de falhas do mock (S24), escondido no toque longo do logo. */
  Faults: undefined;
};
