import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Card, ProgressRing, Text } from '@/ui';

import { useMinutesToRenewal } from '../hooks/useMinutesToRenewal';

export type MissionsSummaryProps = {
  done: number;
  total: number;
  serverTime: string;
  receivedAt: number;
};

/** O cartão roxo do topo: o anel com quantas foram feitas e quando elas renovam. */
export function MissionsSummary({ done, total, serverTime, receivedAt }: MissionsSummaryProps) {
  const styles = useStyles();
  const t = texts.missions;
  const minutes = useMinutesToRenewal(serverTime, receivedAt);
  return (
    <Card variant="game" tone="celebration" style={styles.card}>
      <ProgressRing
        value={done}
        max={total}
        label={t.summaryCount(done, total)}
        accessibilityLabel={t.summaryA11y(done, total)}
      />
      <View style={styles.text}>
        <Text variant="summaryTitle" color="onCelebration">
          {t.summaryTitle(done, total)}
        </Text>
        <Text variant="note" color="onCelebration">
          {t.renews(minutes)}
        </Text>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  // o contorno e a sombra do protótipo são os de 3, não a sombra forte do Card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.panelPaddingV,
    boxShadow: t.shadow.game,
  },
  text: { flex: 1, minWidth: 0, gap: t.space[4] },
}));
