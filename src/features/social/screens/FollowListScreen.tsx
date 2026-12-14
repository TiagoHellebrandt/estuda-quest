import { View } from 'react-native';

import { socialText } from '@/content/pt-BR.extras';
import { makeStyles, useTheme } from '@/theme';
import {
  Button,
  GameHeader,
  GameIcon,
  Screen,
  ScreenState,
  SegmentedTabs,
  Text,
  type SegmentedTab,
} from '@/ui';

import { StudentList } from '../components/StudentList';
import { StudentRow } from '../components/StudentRow';
import type { FollowTab, StudentSummary } from '../types';

export type FollowListScreenProps = {
  tab: FollowTab;
  onChangeTab: (tab: FollowTab) => void;
  people: readonly StudentSummary[];
  onOpenProfile: (id: string) => void;
  onToggleFollow: (id: string, follow: boolean) => void;
  /** Quantos em cada lista, para as abas; sem o número ainda, a aba mostra só o nome. */
  counts?: { followers?: number; following?: number };
  /** As listas do próprio aluno: "Seus amigos", "segue você" e o cartão vazio que leva à busca. */
  mine?: boolean;
  onSearch?: () => void;
  status?: 'loading' | 'error' | 'offline' | 'ready';
  onRetry?: () => void;
  /** A linha do próprio aluno fica sem o botão de seguir. */
  selfId?: string;
  followFailed?: boolean;
  onBack?: () => void;
};

// S20 Seguidores e seguindo (Seguindo.dc.html e SeguindoVazio.dc.html).
export function FollowListScreen({
  tab,
  onChangeTab,
  people,
  onOpenProfile,
  onToggleFollow,
  counts = {},
  mine = false,
  onSearch,
  status = 'ready',
  onRetry = () => undefined,
  selfId,
  followFailed = false,
  onBack,
}: FollowListScreenProps) {
  const styles = useStyles();
  const tabs: readonly SegmentedTab<FollowTab>[] = [
    {
      key: 'followers',
      label: socialText.tabWithCount(socialText.followersTab, counts.followers),
    },
    {
      key: 'following',
      label: socialText.tabWithCount(socialText.followingTab, counts.following),
    },
  ];
  const followersOfMine = mine && tab === 'followers';
  return (
    <Screen
      scroll
      density="game"
      contentStyle={styles.content}
      header={
        <GameHeader
          title={mine ? socialText.myFollowsTitle : socialText.followsTitle}
          back={onBack ? { accessibilityLabel: socialText.back, onPress: onBack } : undefined}
          search={
            mine && onSearch
              ? { accessibilityLabel: socialText.searchTitle, onPress: onSearch }
              : undefined
          }
        />
      }
    >
      <SegmentedTabs
        tabs={tabs}
        selected={tab}
        onChange={onChangeTab}
        accessibilityLabel={socialText.followsTitle}
      />
      {followFailed ? (
        <Text accessibilityRole="alert" color="textSecondary" style={styles.intro}>
          {socialText.followError}
        </Text>
      ) : null}
      <ScreenState
        status={status}
        loadingLabel={socialText.loadingList}
        error={{
          title: socialText.listError,
          message: socialText.errorHint,
          retryLabel: socialText.retry,
          onRetry,
        }}
        offline={{ title: socialText.offlineTitle, message: socialText.offlineLoadHint }}
      >
        {people.length === 0 ? (
          <EmptyCard
            tab={tab}
            mine={mine}
            noFollowers={counts.followers === 0}
            onSearch={onSearch}
          />
        ) : (
          <View>
            {followersOfMine ? (
              <Text variant="fine" color="textSecondary" style={styles.intro}>
                {socialText.followersIntro}
              </Text>
            ) : null}
            <StudentList>
              {people.map((p, i) => (
                <StudentRow
                  key={p.id}
                  student={p}
                  detail={socialText.rowDetail(p.level, followersOfMine)}
                  onOpen={onOpenProfile}
                  onToggleFollow={p.id === selfId ? undefined : onToggleFollow}
                  followBack={followersOfMine}
                  last={i === people.length - 1}
                />
              ))}
            </StudentList>
          </View>
        )}
      </ScreenState>
    </Screen>
  );
}

/** O cartão vazio de SeguindoVazio.dc.html; nas listas de outro aluno, só o título. */
function EmptyCard({
  tab,
  mine,
  noFollowers,
  onSearch,
}: {
  tab: FollowTab;
  mine: boolean;
  noFollowers: boolean;
  onSearch?: () => void;
}) {
  const styles = useStyles();
  const theme = useTheme();
  const following = tab === 'following';
  const title = mine
    ? following
      ? socialText.myNoFollowing
      : socialText.myNoFollowers
    : following
      ? socialText.noFollowing
      : socialText.noFollowers;
  const message = mine
    ? following
      ? socialText.myNoFollowingHint
      : socialText.myNoFollowersHint
    : socialText.noFollowsHint;
  return (
    <View style={styles.emptyCard}>
      <View style={styles.circle}>
        <GameIcon name="people" size={theme.size.emptyCircleIcon} color="link" strokeWidth={1.8} />
      </View>
      <Text variant="inviteTitle" accessibilityRole="header" style={styles.emptyTitle}>
        {title}
      </Text>
      <Text variant="lead" color="textSecondary" style={styles.center}>
        {message}
      </Text>
      {mine && onSearch ? (
        <View style={styles.action}>
          <Button
            variant="primaryGame"
            tall
            label={socialText.findClassmates}
            accessibilityLabel={socialText.findClassmates}
            onPress={onSearch}
          />
        </View>
      ) : null}
      {mine && following && noFollowers ? (
        <Text variant="fine" color="textSecondary" style={[styles.center, styles.footnote]}>
          {socialText.myNoFollowersNote}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.space[8] },
  intro: { marginTop: t.space[4], marginBottom: t.space[8], marginHorizontal: t.space[4] },
  center: { textAlign: 'center' },
  // section.card do SeguindoVazio: branco, raio 20, sombra suave; dentro, tudo centrado com 10
  emptyCard: {
    marginTop: t.space[4],
    alignItems: 'center',
    gap: t.size.listGap,
    paddingTop: t.size.panelPaddingV + t.space[8],
    paddingBottom: t.size.panelPaddingV + t.space[4],
    paddingHorizontal: t.space[16] + t.space[8],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
  },
  circle: {
    width: t.size.emptyCircle,
    height: t.size.emptyCircle,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.selected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { textAlign: 'center', marginTop: t.space[4] },
  action: { alignSelf: 'stretch', marginTop: t.size.shortGap },
  footnote: { marginTop: t.size.shortGap },
}));
