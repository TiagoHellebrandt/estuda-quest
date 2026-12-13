import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { itemForLevel, OUTFITS, type LevelProgress } from '@/domain/level';
import { makeStyles } from '@/theme';
import { Card, LockedItemArt, ProgressBar, Text } from '@/ui';

/** O nível do aluno, o XP dentro dele e o que vem no próximo. */
export function MissionsLevelCard({ level, current, needed }: LevelProgress) {
  const styles = useStyles();
  const t = texts.missions;
  const next = level + 1;
  const missing = needed - current;
  return (
    <Card variant="panel" style={styles.card}>
      <View style={styles.art}>
        <LockedItemArt />
      </View>
      <View style={styles.body}>
        <Text variant="cardTitle">{t.level(level)}</Text>
        <View style={styles.row}>
          <View style={styles.bar}>
            <ProgressBar
              variant="game"
              tone="achievement"
              value={current}
              max={needed}
              accessibilityLabel={t.xpA11y(level, current, needed)}
            />
          </View>
          <Text variant="fineBlack">{t.xp(current, needed)}</Text>
        </View>
        <Text variant="fine" color="textSecondary">
          {itemForLevel(next, OUTFITS)
            ? t.missingForOutfit(missing, next)
            : t.missingForLevel(missing, next)}
        </Text>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.space[12] },
  art: {
    width: t.size.outfitBoxWidth,
    height: t.size.outfitBoxHeight,
    borderRadius: t.radius.alternative,
    backgroundColor: t.color.locked,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, minWidth: 0, gap: t.size.pointsGap },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  bar: { flex: 1 },
}));
