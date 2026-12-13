import { useEffect } from 'react';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import type { Progress, Totals } from '@/domain/schemas';
import { displayedTotal, seedTotals } from '@/domain/totals';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';

const totalsOf = ({ totalPoints, weekPoints, questionsAnswered }: Progress): Totals => ({
  totalPoints,
  weekPoints,
  questionsAnswered,
});

/**
 * Os selos do cabeçalho do jogo (streak e pontos), com os valores do servidor. Os pontos são os
 * mesmos do contador da questão: o GET /me entra nos totais da fila, que somam o otimista.
 */
export function useGameSeals() {
  const { queue } = useServices();
  const progress = useMe((me) => me.progress).data;
  const totals = useStore(queue, (s) => s.totals);

  useEffect(() => {
    if (!progress) return;
    const { confirmed } = seedTotals(totals, totalsOf(progress));
    // grava só quando muda algum número, senão o próprio efeito se chamaria de novo
    if (
      confirmed.totalPoints !== totals.confirmed.totalPoints ||
      confirmed.questionsAnswered !== totals.confirmed.questionsAnswered
    ) {
      queue.getState().setConfirmed(confirmed);
    }
  }, [progress, totals, queue]);

  if (!progress) return {};
  const days = progress.streak.current;
  // já no primeiro desenho com o valor do servidor, sem passar pelo zero
  const seeded = seedTotals(totals, totalsOf(progress));
  return {
    streak: { days, accessibilityLabel: texts.header.streakA11y(days) },
    points: {
      value: displayedTotal(seeded.confirmed.totalPoints, seeded.pending),
      accessibilityLabel: texts.points.a11y,
    },
  };
}
