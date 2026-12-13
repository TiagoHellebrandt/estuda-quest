import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import { socialText } from '@/content/pt-BR.extras';
import type { RootStackParams } from '@/lib/navigation';
import { Card, GameHeader, Screen, ScreenState, Text } from '@/ui';

import { RankingList } from '../components/RankingList';
import { RankingRow } from '../components/RankingRow';
import { RankingSkeleton } from '../components/RankingSkeleton';
import { useRanking } from '../hooks/useRanking';

type Props = NativeStackScreenProps<RootStackParams, 'Ranking'>;

/** S14 Ranking da semana (R05): lista paginada, minha linha sempre visível e o vazio. */
export function RankingScreen({ navigation }: Props) {
  const ranking = useRanking();
  const data = ranking.data;
  const status = data
    ? data.items.length === 0
      ? 'empty'
      : 'ready'
    : ranking.isError
      ? 'error'
      : 'loading';

  return (
    <Screen
      header={
        <GameHeader
          title={texts.ranking.title}
          spacer
          search={{
            accessibilityLabel: socialText.searchTitle,
            onPress: () => navigation.navigate('Search'),
          }}
        />
      }
    >
      <Text color="textSecondary">{texts.ranking.week}</Text>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<RankingSkeleton />}
        error={{
          title: texts.ranking.loadError,
          retryLabel: texts.ranking.retry,
          onRetry: () => void ranking.refetch(),
        }}
        empty={{
          icon: 'podium-outline',
          title: texts.ranking.emptyTitle,
          message: texts.ranking.emptyMessage,
        }}
      >
        {data ? (
          <RankingList
            items={data.items}
            loadingMore={ranking.isFetchingNextPage}
            refreshing={ranking.isRefetching && !ranking.isFetchingNextPage}
            onEndReached={() => {
              if (ranking.hasNextPage && !ranking.isFetching) void ranking.fetchNextPage();
            }}
            onRefresh={() => void ranking.refresh()}
          />
        ) : null}
      </ScreenState>
      {data ? (
        data.me ? (
          <RankingRow item={data.me} mine />
        ) : (
          <Card variant="game" tone="ranking">
            <Text variant="bodyStrong">{texts.ranking.noPoints}</Text>
          </Card>
        )
      ) : null}
    </Screen>
  );
}
