import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { socialText } from '@/content/pt-BR.extras';
import type { RootStackParams } from '@/lib/navigation';
import { useMe } from '@/lib/useMe';
import { makeStyles } from '@/theme';
import { GameHeader, Screen, ScreenState } from '@/ui';

import { RankingHeader } from '../components/RankingHeader';
import { RankingInvite } from '../components/RankingInvite';
import { RankingList } from '../components/RankingList';
import { RankingRow } from '../components/RankingRow';
import { RankingSkeleton } from '../components/RankingSkeleton';
import { TieSheet } from '../components/TieSheet';
import { TopOfWeek } from '../components/TopOfWeek';
import { useRanking } from '../hooks/useRanking';

type Props = NativeStackScreenProps<RootStackParams, 'Ranking'>;

const PODIUM = 3;

/**
 * S14 Ranking da semana (R05). Sem pontos na semana: o convite e o topo (RankingNovo). Com
 * pontos: o topo roxo com o pódio, a lista paginada do 4º em diante e a minha linha fixa (Ranking).
 */
export function RankingScreen({ navigation }: Props) {
  const styles = useStyles();
  const ranking = useRanking();
  const look = useMe((me) => me.user.avatar).data;
  const [tieOpen, setTieOpen] = useState(false);
  const data = ranking.data;
  const openSearch = () => navigation.navigate('Search');

  if (data?.me) {
    const me = data.me;
    return (
      <Screen
        topInsetColor="celebration"
        header={
          <RankingHeader
            top={data.items.slice(0, PODIUM)}
            meId={me.userId}
            onSearch={openSearch}
            onTieRule={() => setTieOpen(true)}
          />
        }
        contentStyle={styles.withPoints}
      >
        <View style={styles.fill}>
          <RankingList
            items={data.items.slice(PODIUM)}
            meId={me.userId}
            loadingMore={ranking.isFetchingNextPage}
            refreshing={ranking.isRefetching && !ranking.isFetchingNextPage}
            onEndReached={() => {
              if (ranking.hasNextPage && !ranking.isFetching) void ranking.fetchNextPage();
            }}
            onRefresh={() => void ranking.refresh()}
          />
        </View>
        <RankingRow item={me} mine fixed />
        <TieSheet visible={tieOpen} onClose={() => setTieOpen(false)} />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      density="game"
      contentStyle={styles.newcomer}
      header={
        <GameHeader
          title={texts.ranking.title}
          spacer
          search={{ accessibilityLabel: socialText.searchTitle, onPress: openSearch }}
        />
      }
    >
      <ScreenState
        status={data ? 'ready' : ranking.isError ? 'error' : 'loading'}
        loadingLabel={texts.loading}
        skeleton={<RankingSkeleton />}
        error={{
          title: texts.ranking.loadError,
          retryLabel: texts.ranking.retry,
          onRetry: () => void ranking.refetch(),
        }}
      >
        {data ? (
          <View style={styles.cards}>
            <RankingInvite look={look} onOpenFirstChest={() => navigation.navigate('Map')} />
            <TopOfWeek items={data.items} />
          </View>
        ) : null}
      </ScreenState>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  fill: { flex: 1 },
  // padding 8 12 24 e gap 12 do protótipo RankingNovo
  newcomer: { paddingTop: t.space[8] },
  cards: { gap: t.space[12] },
  // como no protótipo, a lista sobe por cima do pódio, com 12 dos lados
  withPoints: {
    marginTop: -t.size.podiumOverlap,
    paddingHorizontal: t.space[12],
    gap: t.space[12],
  },
}));
