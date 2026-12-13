import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

/** Carregando o plano (R13): os dois cartões, do plano atual e do que o Premium muda. */
export function PlanSkeleton() {
  const t = useTheme();
  const line = t.typography.body.lineHeight;
  return (
    <>
      <Skeleton testID="plan-skeleton" width="100%" height={line * 2 + t.space[8] + t.space[32]} />
      <Skeleton testID="plan-skeleton" width="100%" height={line * 3 + t.space[8] + t.space[32]} />
    </>
  );
}
