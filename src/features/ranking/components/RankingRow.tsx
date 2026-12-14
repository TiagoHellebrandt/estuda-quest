import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RankingItem } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Avatar, formatNumber, Text } from '@/ui';

export type RankingRowProps = {
  item: RankingItem;
  mine?: boolean;
  /** A minha linha fixa embaixo da lista, com a altura de 58 do protótipo. */
  fixed?: boolean;
};

/**
 * Uma linha da lista do ranking (Ranking.dc.html): posição, personagem, nome e pontos. A minha
 * é lima, com contorno preto e sombra dura, e diz "Você".
 */
export function RankingRow({ item, mine = false, fixed = false }: RankingRowProps) {
  const styles = useStyles();
  const t = useTheme();
  const points = formatNumber(item.weekPoints);
  return (
    <View
      accessible
      accessibilityLabel={
        fixed
          ? texts.ranking.mineA11y(item.position, points)
          : texts.ranking.rowA11y(
              item.position,
              mine ? texts.ranking.you : item.displayName,
              points,
            )
      }
      style={[styles.row, mine && styles.mine, fixed && styles.fixed]}
    >
      <Text variant="counter" style={styles.position}>
        {texts.ranking.position(item.position)}
      </Text>
      <Avatar
        {...item.avatar}
        round
        outlined={mine}
        size={t.size.rankAvatar}
        accessibilityLabel={mine ? texts.ranking.you : item.displayName}
      />
      <Text variant={mine ? 'rowNameStrong' : 'rowName'} style={styles.name} numberOfLines={1}>
        {mine ? texts.ranking.you : item.displayName}
      </Text>
      <Text variant={mine ? 'rowNameStrong' : 'priceNote'} style={styles.points}>
        {points}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.listGap,
    minHeight: t.size.rankRow,
    paddingVertical: t.size.pointsGap,
    paddingHorizontal: t.space[12],
    borderRadius: t.radius.rankRow,
    backgroundColor: t.color.surface,
  },
  mine: {
    backgroundColor: t.color.ranking,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  fixed: { minHeight: t.size.myRankRow },
  position: { width: t.size.rankPosition },
  name: { flex: 1, minWidth: 0 },
  points: { width: t.size.rankPoints, textAlign: 'right' },
}));
