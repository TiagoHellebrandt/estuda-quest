import { MissionsToday, type Mission, type MissionKind, type TodayStats } from './schemas';

export type PickedMissions = { missions: readonly Mission[]; source: 'server' | 'default' };

/**
 * Missões do dia vêm de IA, então não são confiáveis: fora do schema, meta impossível ou outro dia
 * viram as missões padrão, sem erro para o aluno. As padrão chegam por parâmetro porque o título
 * é texto do aluno e fica em src/content.
 */
export function pickMissions(
  raw: unknown,
  today: string,
  fallback: readonly Mission[],
): PickedMissions {
  const parsed = MissionsToday.safeParse(raw);
  return parsed.success && parsed.data.day === today
    ? { missions: parsed.data.missions, source: 'server' }
    : { missions: fallback, source: 'default' };
}

const STAT_BY_KIND: Record<MissionKind, (t: TodayStats) => number> = {
  ANSWER_QUESTIONS: (t) => t.answered,
  CORRECT_ANSWERS: (t) => t.correct,
  FAST_CORRECT: (t) => t.fastCorrect,
  COMPLETE_BLOCKS: (t) => t.blocksCompleted,
};

/** O progresso sai das estatísticas do dia; o servidor confere de novo no resgate. */
export function missionProgress(
  mission: Mission,
  today: TodayStats,
): { value: number; done: boolean } {
  const value = STAT_BY_KIND[mission.kind](today);
  return { value: Math.min(value, mission.target), done: value >= mission.target };
}
