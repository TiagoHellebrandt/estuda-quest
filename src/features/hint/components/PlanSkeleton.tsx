import { View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';
import { Skeleton } from '@/ui';

/**
 * Carregando o plano (R13), com a forma do protótipo Plano: o número de dicas, as três lâmpadas,
 * os dois cartões lado a lado, o cartão do que muda e o botão.
 */
export function PlanSkeleton() {
  const t = useTheme();
  const styles = useStyles();
  const card = t.typography.planTitle.lineHeight + t.typography.small.lineHeight * 4;
  return (
    <>
      <Skeleton testID="plan-skeleton" width="60%" height={t.typography.bigNumber.lineHeight} />
      <View style={styles.row}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} testID="plan-skeleton" width={t.size.bulb} height={t.size.bulb} />
        ))}
      </View>
      <View style={styles.cards}>
        <View style={styles.fill}>
          <Skeleton testID="plan-skeleton" width="100%" height={card} />
        </View>
        <View style={styles.fill}>
          <Skeleton testID="plan-skeleton" width="100%" height={card} />
        </View>
      </View>
      <Skeleton testID="plan-skeleton" width="100%" height={t.typography.bodyLong.lineHeight * 3} />
      <Skeleton testID="plan-skeleton" width="100%" height={t.size.planButton} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.space[8] },
  cards: { flexDirection: 'row', gap: t.size.headerGap },
  fill: { flex: 1 },
}));
