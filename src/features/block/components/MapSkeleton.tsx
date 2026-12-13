import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

const ROWS = 3;

/** Carregando o mapa (R13): a forma dos cartões de baú, no lugar de spinner. */
export function MapSkeleton() {
  const t = useTheme();
  // ícone, nome e legenda do ChestRow, com a margem do cartão
  const height = t.touchTarget + t.typography.bodyStrong.lineHeight + t.space[32];
  return (
    <>
      {Array.from({ length: ROWS }, (_, i) => (
        <Skeleton key={i} testID="map-skeleton" width="100%" height={height} />
      ))}
    </>
  );
}
