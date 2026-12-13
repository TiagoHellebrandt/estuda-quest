import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

const MISSIONS = 3;

/** Carregando as missões (R13): os três cartões do dia, no lugar de spinner. */
export function MissionsSkeleton() {
  const t = useTheme();
  // título, barra de progresso e a linha do XP do MissionCard
  const height = t.typography.bodyStrong.lineHeight + t.touchTarget + t.space[32] * 2;
  return (
    <>
      {Array.from({ length: MISSIONS }, (_, i) => (
        <Skeleton key={i} testID="missions-skeleton" width="100%" height={height} />
      ))}
    </>
  );
}
