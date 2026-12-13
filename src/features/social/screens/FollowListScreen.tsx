import { View } from 'react-native';

import { socialText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Chip } from '../../../ui/Chip';
import { GameHeader } from '../../../ui/GameHeader';
import { Screen } from '../../../ui/Screen';
import { ScreenState } from '../../../ui/ScreenState';
import { Text } from '../../../ui/Text';
import { StudentRow } from '../components/StudentRow';
import type { FollowTab, StudentSummary } from '../types';

export type FollowListScreenProps = {
  tab: FollowTab;
  onChangeTab: (tab: FollowTab) => void;
  people: readonly StudentSummary[];
  onOpenProfile: (id: string) => void;
  onToggleFollow: (id: string, follow: boolean) => void;
  status?: 'loading' | 'error' | 'offline' | 'ready';
  onRetry?: () => void;
  /** A linha do próprio aluno fica sem o botão de seguir. */
  selfId?: string;
  followFailed?: boolean;
  onBack?: () => void;
};

const TABS: readonly { tab: FollowTab; label: string }[] = [
  { tab: 'followers', label: socialText.followersTab },
  { tab: 'following', label: socialText.followingTab },
];

// S20 Seguidores e seguindo.
export function FollowListScreen({
  tab,
  onChangeTab,
  people,
  onOpenProfile,
  onToggleFollow,
  status = 'ready',
  onRetry = () => undefined,
  selfId,
  followFailed = false,
  onBack,
}: FollowListScreenProps) {
  const styles = useStyles();
  return (
    <Screen
      scroll
      header={
        <GameHeader
          title={socialText.followsTitle}
          back={onBack ? { accessibilityLabel: socialText.back, onPress: onBack } : undefined}
        />
      }
    >
      <View style={styles.tabs}>
        {TABS.map((t) => (
          <Chip
            key={t.tab}
            label={t.label}
            accessibilityLabel={t.label}
            selected={tab === t.tab}
            onPress={() => onChangeTab(t.tab)}
          />
        ))}
      </View>
      {followFailed ? (
        <Text accessibilityRole="alert" color="textSecondary">
          {socialText.followError}
        </Text>
      ) : null}
      <ScreenState
        status={status === 'ready' && people.length === 0 ? 'empty' : status}
        loadingLabel={socialText.loadingList}
        error={{
          title: socialText.listError,
          message: socialText.errorHint,
          retryLabel: socialText.retry,
          onRetry,
        }}
        offline={{ title: socialText.offlineTitle, message: socialText.offlineLoadHint }}
        empty={{
          icon: 'people',
          title: tab === 'followers' ? socialText.noFollowers : socialText.noFollowing,
          message: socialText.noFollowsHint,
        }}
      >
        <View style={styles.list}>
          {people.map((p) => (
            <StudentRow
              key={p.id}
              student={p}
              onOpen={onOpenProfile}
              onToggleFollow={p.id === selfId ? undefined : onToggleFollow}
            />
          ))}
        </View>
      </ScreenState>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  tabs: { flexDirection: 'row', gap: t.space[8] },
  list: { gap: t.space[8] },
}));
