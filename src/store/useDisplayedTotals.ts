import { useStore } from 'zustand';

import { displayedTotal } from '@/domain/totals';
import { useServices } from '@/lib/services';

/** Totais na tela: confirmados pelo servidor mais os pontos otimistas da fila. */
export function useDisplayedTotals(): { totalPoints: number; weekPoints: number } {
  const { queue } = useServices();
  const totals = useStore(queue, (s) => s.totals);
  return {
    totalPoints: displayedTotal(totals.confirmed.totalPoints, totals.pending),
    weekPoints: displayedTotal(totals.confirmed.weekPoints, totals.pending),
  };
}
