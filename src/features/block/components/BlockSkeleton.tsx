import { useTheme } from '@/theme';
import { Skeleton } from '@/ui';

const ALTERNATIVES = 4;

/** Carregando o bloco (R13): progresso, timer, enunciado e alternativas, no lugar de spinner. */
export function BlockSkeleton() {
  const t = useTheme();
  return (
    <>
      <Skeleton testID="block-skeleton" width="30%" height={t.typography.caption.lineHeight} />
      <Skeleton testID="block-skeleton" width="100%" height={t.space[12]} />
      <Skeleton
        testID="block-skeleton"
        width="100%"
        height={t.typography.bodyStrong.lineHeight * 3}
      />
      {Array.from({ length: ALTERNATIVES }, (_, i) => (
        <Skeleton key={i} testID="block-skeleton" width="100%" height={t.size.alternativeHeight} />
      ))}
    </>
  );
}
