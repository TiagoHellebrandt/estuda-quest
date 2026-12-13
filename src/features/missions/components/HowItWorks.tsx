import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Card, Text } from '@/ui';

/** Os quatro passos das missões, como no protótipo. */
export function HowItWorks() {
  const styles = useStyles();
  const t = texts.missions;
  return (
    <Card variant="panel" style={styles.card}>
      <Text variant="cardTitle" accessibilityRole="header">
        {t.howTitle}
      </Text>
      {t.steps.map((step, index) => (
        <View key={step} style={styles.row}>
          <View style={styles.dot}>
            <Text variant="fineBlack" color="accentText">
              {index + 1}
            </Text>
          </View>
          <Text variant="step" style={styles.text}>
            {step}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.size.listGap },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.size.listGap },
  dot: {
    minWidth: t.size.stepDot,
    minHeight: t.size.stepDot,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.step,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
}));
