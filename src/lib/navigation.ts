// Rotas do app. Ficam em src/lib porque as telas (features) não importam src/app.
export type RootStackParams = {
  Welcome: undefined;
  Login: undefined;
  Map: undefined;
  /** Bloco do baú: o que vem depois de afterBlockId (null = o próximo do aluno). */
  Block: { afterBlockId: string | null };
  /** Resultado do bloco (S10): acertos e pontos otimistas; o servidor corrige o total depois. */
  Result: { correct: number; total: number; points: number };
<<<<<<< HEAD
  /** Perfil (S15) com os selos das conquistas. */
  Profile: undefined;
  /** Ranking da semana (S14). */
  Ranking: undefined;
  /** Missões do dia (S12) com o resgate de XP. */
  Missions: undefined;
=======
  /** Perfil (S15) com o streak e o streak perdido (S16). */
  Profile: undefined;
>>>>>>> 3727a8d (wip: F08-T02 - previous work)
  /** Plano e dicas da IA (S17). */
  Plan: undefined;
  /** Porta da feature flag desligada (S23). */
  GamificationUnavailable: undefined;
};
