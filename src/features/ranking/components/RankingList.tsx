import { FlatList, RefreshControl } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RankingItem } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Skeleton } from '@/ui';

import { RankingRow } from './RankingRow';

export type RankingListProps = {
  items: readonly RankingItem[];
  loadingMore: boolean;
  refreshing: boolean;
  onEndReached: () => void;
  onRefresh: () => void;
};

/** A lista paginada do ranking: pede a próxima página perto do fim e atualiza ao puxar. */
export function RankingList({
  items,
  loadingMore,
  refreshing,
  onEndReached,
  onRefresh,
}: RankingListProps) {
  const styles = useStyles();
  return (
    <FlatList
      accessibilityLabel={texts.ranking.listA11y}
      data={items}
      keyExtractor={(item) => item.userId}
      renderItem={({ item }) => <RankingRow item={item} />}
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
        loadingMore ? <Skeleton width="100%" height={64} testID="ranking-more" /> : null
      }
    />
  );
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.space[8], paddingBottom: t.space[16] },
}));
