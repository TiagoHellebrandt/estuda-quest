import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { HintQuota } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { GameIcon, Text } from '@/ui';

type Bulb = 'used' | 'left' | 'unlimited';

/** Topo do Plano: quantas dicas sobram hoje, uma lâmpada por dica e quando voltam. */
export function HintBulbs({ quota }: { quota: HintQuota }) {
  const styles = useStyles();
  const unlimited = quota.limit === null;
  const limit = quota.limit ?? 0;
  const left = Math.max(limit - quota.used, 0);
  const bulbs: Bulb[] = unlimited
    ? ['unlimited', 'unlimited', 'unlimited']
    : Array.from({ length: limit }, (_, i) => (i < quota.used ? 'used' : 'left'));

  return (
    <View style={styles.section}>
      <Text variant="label" color="onDarkSecondary">
        {texts.plan.today}
      </Text>
      <View
        accessible
        accessibilityLabel={unlimited ? texts.plan.unlimitedA11y : texts.plan.leftA11y(left, limit)}
        style={styles.count}
      >
        <Text variant="bigNumber" color="onDark">
          {unlimited ? texts.plan.unlimitedSymbol : String(left)}
        </Text>
        <Text variant="bodyMedium" color="onDark">
          {unlimited ? texts.plan.unlimited : texts.plan.left(limit)}
        </Text>
      </View>
      <View
        style={styles.bulbs}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {bulbs.map((bulb, i) => (
          <View key={i} testID={`hint-bulb-${bulb}`} style={[styles.bulb, styles[bulb]]}>
            <GameIcon
              name="bulb"
              size={22}
              strokeWidth={2.4}
              color={bulb === 'used' ? 'hintUsedStroke' : 'text'}
            />
          </View>
        ))}
      </View>
      <Text variant="small" color="onDarkSecondary">
        {unlimited ? texts.plan.resetsUnlimited : texts.plan.resets}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  section: {
    gap: t.size.headerGap,
    paddingVertical: t.space[4],
  },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: t.space[8] },
  bulbs: { flexDirection: 'row', gap: t.space[8] },
  bulb: {
    width: t.size.bulb,
    height: t.size.bulb,
    borderRadius: t.radius.alternative,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    alignItems: 'center',
    justifyContent: 'center',
  },
  used: { backgroundColor: t.color.hintUsed },
  left: { backgroundColor: t.color.points },
  unlimited: { backgroundColor: t.color.ranking },
}));
