import type { Totals } from './schemas';

/** Totais confirmados pelo servidor mais os pontos otimistas de cada resposta na fila. */
export type TotalsState = {
  confirmed: Totals;
  pending: Readonly<Record<string, number>>; // answerId → pontos otimistas
};

/** A tela sempre mostra confirmados + soma dos pendentes. */
export const displayedTotal = (
  confirmed: number,
  pending: Readonly<Record<string, number>>,
): number => confirmed + Object.values(pending).reduce((sum, points) => sum + points, 0);

/** questionsAnswered serve de versão: totais mais velhos que os atuais são ignorados. */
export const isNewerTotals = (
  incoming: { questionsAnswered: number },
  current: { questionsAnswered: number },
): boolean => incoming.questionsAnswered >= current.questionsAnswered;

/**
 * Totais do GET /me: entram só sem resposta pendente (o servidor pode já ter contado uma que ainda
 * soma como otimista) e se não forem mais velhos que os confirmados.
 */
export function seedTotals(state: TotalsState, server: Totals): TotalsState {
  const pending = Object.keys(state.pending).length > 0;
  return pending || !isNewerTotals(server, state.confirmed)
    ? state
    : { ...state, confirmed: server };
}

export const addPending = (state: TotalsState, answerId: string, points: number): TotalsState => ({
  ...state,
  pending: { ...state.pending, [answerId]: points },
});

/**
 * Numa só atualização, o otimista sai e os totais do servidor entram (se forem mais novos).
 * Assim o número anda do valor previsto para o do servidor, sem sumir nem passar por zero.
 */
export function confirmPending(state: TotalsState, answerId: string, totals: Totals): TotalsState {
  const { [answerId]: _confirmed, ...pending } = state.pending;
  return {
    confirmed: isNewerTotals(totals, state.confirmed) ? totals : state.confirmed,
    pending,
  };
}
