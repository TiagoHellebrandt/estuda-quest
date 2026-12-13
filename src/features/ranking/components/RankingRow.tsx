import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RankingItem } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Avatar, Card, formatNumber, Text } from '@/ui';

export type RankingRowProps = { item: RankingItem; mine?: boolean };

/** Uma linha do ranking: posição, personagem, nome e pontos da semana. A minha vem destacada. */
export function RankingRow({ item, mine = false }: RankingRowProps) {
  const styles = useStyles();
  const points = formatNumber(item.weekPoints);
  return (
    <Card variant={mine ? 'game' : 'app'} tone="ranking" style={styles.row}>
      <View
        accessible
        accessibilityLabel={
          mine
            ? texts.ranking.mineA11y(item.position, points)
            : texts.ranking.rowA11y(item.position, item.displayName, points)
        }
        style={styles.line}
      >
        <Text variant="bodyStrong" style={styles.position}>
          {texts.ranking.position(item.position)}
        </Text>
        <Avatar
          size={40}
          skinTone={item.avatar.skinTone}
          hairStyle={item.avatar.hairStyle}
          hairColor={item.avatar.hairColor}
          accessibilityLabel={item.displayName}
        />
        <Text variant="bodyStrong" style={styles.name} numberOfLines={1}>
          {mine ? texts.ranking.you : item.displayName}
        </Text>
        <Text variant="subtitle">{points}</Text>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  row: { paddingVertical: t.space[12] },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[12] },
  position: { minWidth: t.space[32] },
  name: { flex: 1 },
}));
