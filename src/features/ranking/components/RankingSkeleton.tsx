import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

const ROWS = 6;

/** Carregando o ranking (R13): as linhas da lista, no lugar de spinner. */
export function RankingSkeleton() {
  const t = useTheme();
  // avatar de 40 com o respiro do RankingRow
  const height = t.space[32] + t.space[8] + t.space[12] * 2;
  return (
    <>
      {Array.from({ length: ROWS }, (_, i) => (
        <Skeleton key={i} testID="ranking-skeleton" width="100%" height={height} />
      ))}
    </>
  );
}
