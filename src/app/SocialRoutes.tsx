import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';

import { socialText } from '@/content/pt-BR.extras';
import { FollowListScreen } from '@/features/social/screens/FollowListScreen';
import { PublicProfileScreen } from '@/features/social/screens/PublicProfileScreen';
import { SearchScreen } from '@/features/social/screens/SearchScreen';
import {
  useFollow,
  useFollowList,
  usePublicProfile,
  useSearch,
} from '@/features/social/hooks/useSocial';
import type { RootStackParams } from '@/lib/navigation';
import { useMe } from '@/lib/useMe';
import { GameHeader, Screen, ScreenState } from '@/ui';

/** S18 ligada a GET /users?query=. */
export function SearchRoute({ navigation }: NativeStackScreenProps<RootStackParams, 'Search'>) {
  const [query, setQuery] = useState('');
  const search = useSearch(query);
  return (
    <SearchScreen
      query={query}
      onChangeQuery={setQuery}
      status={search.status}
      results={search.results}
      onOpenProfile={(userId) => navigation.push('PublicProfile', { userId })}
      onRetry={search.retry}
      onBack={() => navigation.goBack()}
    />
  );
}

/** S19 ligada a GET /users/:id e ao seguir. */
export function PublicProfileRoute({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParams, 'PublicProfile'>) {
  const { userId } = route.params;
  const { profile, status, retry } = usePublicProfile(userId);
  const follow = useFollow();
  const myId = useMe((me) => me.user.id).data;

  if (!profile) {
    return (
      <Screen
        scroll
        header={
          <GameHeader
            title={socialText.profileTitle}
            back={{ accessibilityLabel: socialText.back, onPress: () => navigation.goBack() }}
          />
        }
      >
        <ScreenState
          status={status}
          loadingLabel={socialText.loadingProfile}
          error={{
            title: socialText.profileError,
            message: socialText.errorHint,
            retryLabel: socialText.retry,
            onRetry: retry,
          }}
          offline={{ title: socialText.offlineTitle, message: socialText.offlineLoadHint }}
        >
          {null}
        </ScreenState>
      </Screen>
    );
  }

  return (
    <PublicProfileScreen
      profile={{ ...profile, achievements: profile.achievements.map((a) => a.code) }}
      isSelf={profile.id === myId}
      followFailed={follow.failed}
      onToggleFollow={(next) => follow.toggle(userId, next)}
      onOpenFollows={(tab) => navigation.push('Follows', { userId, tab })}
      onBack={() => navigation.goBack()}
    />
  );
}

/** S20 ligada às listas de seguidores e seguindo, do aluno ou de outro. */
export function FollowsRoute({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParams, 'Follows'>) {
  const { userId, tab } = route.params;
  const list = useFollowList(userId, tab);
  const follow = useFollow();
  const myId = useMe((me) => me.user.id).data;
  return (
    <FollowListScreen
      tab={tab}
      onChangeTab={(next) => navigation.setParams({ tab: next })}
      status={list.status}
      onRetry={list.retry}
      people={list.people}
      selfId={myId}
      followFailed={follow.failed}
      onOpenProfile={(id) => navigation.push('PublicProfile', { userId: id })}
      onToggleFollow={follow.toggle}
      onBack={() => navigation.goBack()}
    />
  );
}
