import { View } from 'react-native';

import { socialText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Chip } from '../../../ui/Chip';
import { EmptyState } from '../../../ui/EmptyState';
import { Screen } from '../../../ui/Screen';
import { StudentRow } from '../components/StudentRow';
import type { FollowTab, StudentSummary } from '../types';

export type FollowListScreenProps = {
  tab: FollowTab;
  onChangeTab: (tab: FollowTab) => void;
  people: readonly StudentSummary[];
  onOpenProfile: (id: string) => void;
  onToggleFollow: (id: string, follow: boolean) => void;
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
}: FollowListScreenProps) {
  const styles = useStyles();
  return (
    <Screen scroll>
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
      {people.length === 0 ? (
        <EmptyState
          icon="people"
          title={tab === 'followers' ? socialText.noFollowers : socialText.noFollowing}
          message={socialText.noFollowsHint}
        />
      ) : (
        <View style={styles.list}>
          {people.map((p) => (
            <StudentRow
              key={p.id}
              student={p}
              onOpen={onOpenProfile}
              onToggleFollow={onToggleFollow}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  tabs: { flexDirection: 'row', gap: t.space[8] },
  list: { gap: t.space[8] },
}));
