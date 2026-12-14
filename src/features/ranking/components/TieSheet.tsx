import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Button, Sheet, Text } from '@/ui';

export type TieSheetProps = { visible: boolean; onClose: () => void };

/** Ranking.dc.html: a folha "Como funciona o desempate", aberta pelo aviso do topo. */
export function TieSheet({ visible, onClose }: TieSheetProps) {
  const styles = useStyles();
  const t = texts.ranking;
  return (
    <Sheet visible={visible} title={t.tieTitle} closeLabel={t.tieClose} onClose={onClose}>
      <View style={styles.body}>
        <View style={styles.steps}>
          {t.tieSteps.map(([before, strong, after], index) => (
            <View key={strong} style={styles.step}>
              <View style={styles.dot}>
                <Text variant="cardTitle" color="onCelebration">
                  {index + 1}
                </Text>
              </View>
              <Text variant="invite" style={styles.grow}>
                {before}
                <Text variant="priceNote">{strong}</Text>
                {after}
              </Text>
            </View>
          ))}
        </View>
        <Text variant="bodyLong" color="textSecondary" style={styles.note}>
          {t.tieNoRepeat}
        </Text>
        <Text variant="small" color="textSecondary">
          {t.tieNoShare}
        </Text>
        <Button
          variant="secondary"
          tall
          label={t.tieOk}
          accessibilityLabel={t.tieOk}
          onPress={onClose}
        />
      </View>
    </Sheet>
  );
}

const useStyles = makeStyles((t) => ({
  body: { gap: t.space[12] },
  steps: { gap: t.size.listGap },
  step: { flexDirection: 'row', gap: t.size.listGap },
  dot: {
    width: t.size.tieStep,
    height: t.size.tieStep,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.celebration,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: { flex: 1 },
  note: { marginTop: t.space[12] },
}));
