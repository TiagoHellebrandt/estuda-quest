import { texts } from '@/content/pt-BR';
import { useDisplayedTotals } from '@/store/useDisplayedTotals';
import { AnimatedNumber } from '@/ui';

/** Pontos do aluno: sobe na hora com o otimista e anda até o valor do servidor, sem piscar. */
export function PointsCounter() {
  const { totalPoints } = useDisplayedTotals();
  return <AnimatedNumber value={totalPoints} accessibilityLabel={texts.points.a11y} />;
}
