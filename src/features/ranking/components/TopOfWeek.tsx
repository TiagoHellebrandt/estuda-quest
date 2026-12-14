import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RankingItem } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Avatar, Card, formatNumber, Text } from '@/ui';

export type TopOfWeekProps = { items: readonly RankingItem[] };

const TOP = 3;

/** RankingNovo: "Quem está no topo agora", os três primeiros da semana, ou o vazio. */
export function TopOfWeek({ items }: TopOfWeekProps) {
  const styles = useStyles();
  const t = useTheme();
  const top = items.slice(0, TOP);
  return (
    <Card variant="panel" accessibilityLabel={texts.ranking.topA11y}>
      <Text variant="overline" color="textSecondary" style={styles.label}>
        {texts.ranking.topTitle}
      </Text>
      {top.length === 0 ? (
        <View style={styles.empty}>
          <Text variant="itemTitle">{texts.ranking.emptyTitle}</Text>
          <Text variant="caption" color="textSecondary">
            {texts.ranking.emptyMessage}
          </Text>
        </View>
      ) : (
        top.map((item, index) => {
          const points = formatNumber(item.weekPoints);
          return (
            <View
              key={item.userId}
              accessible
              accessibilityLabel={texts.ranking.rowA11y(item.position, item.displayName, points)}
              style={[styles.row, index < top.length - 1 && styles.divider]}
            >
              <Text variant="counter" style={styles.position}>
                {texts.ranking.position(item.position)}
              </Text>
              <Avatar
                {...item.avatar}
                round
                size={t.size.topAvatar}
                accessibilityLabel={item.displayName}
              />
              <Text variant="priceNote" numberOfLines={1} style={styles.name}>
                {item.displayName}
              </Text>
              <Text variant="topPoints">{points}</Text>
            </View>
          );
        })
      )}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  label: { marginBottom: t.size.pointsGap },
  // no protótipo as linhas ficam a 75%, como prévia do que o aluno vai disputar
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    // 56 de conteúdo mais 8 em cima e embaixo, como no CSS do protótipo
    minHeight: t.size.topRow + 2 * t.space[8],
    paddingVertical: t.space[8],
    opacity: 0.75,
  },
  divider: { borderBottomWidth: t.size.cardBorder, borderBottomColor: t.color.background },
  position: { width: t.size.topPosition, textAlign: 'center' },
  name: { flex: 1 },
  empty: { gap: t.space[4], paddingVertical: t.space[8] },
}));
