import { FlatList, RefreshControl } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RankingItem } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Skeleton } from '@/ui';

import { RankingRow } from './RankingRow';

export type RankingListProps = {
  items: readonly RankingItem[];
  /** A minha linha aparece lima também dentro da lista. */
  meId: string | null;
  loadingMore: boolean;
  refreshing: boolean;
  onEndReached: () => void;
  onRefresh: () => void;
};

/** A lista paginada do ranking: pede a próxima página perto do fim e atualiza ao puxar. */
export function RankingList({
  items,
  meId,
  loadingMore,
  refreshing,
  onEndReached,
  onRefresh,
}: RankingListProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <FlatList
      accessibilityLabel={texts.ranking.listA11y}
      data={items}
      keyExtractor={(item) => item.userId}
      renderItem={({ item }) => <RankingRow item={item} mine={item.userId === meId} />}
      contentContainerStyle={styles.content}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          accessibilityLabel={texts.ranking.refreshA11y}
        />
      }
      ListFooterComponent={
        loadingMore ? (
          <Skeleton width="100%" height={theme.size.rankRow} testID="ranking-more" />
        ) : null
      }
    />
  );
}

const useStyles = makeStyles((t) => ({
  // padding 10 12 e gap 8 do protótipo; o fim deixa ver a última linha acima da minha
  content: { gap: t.space[8], paddingTop: t.size.listGap, paddingBottom: t.space[12] },
}));
