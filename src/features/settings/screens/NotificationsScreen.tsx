import { Fragment, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { settingsText } from '@/content/pt-BR.extras';
import { makeStyles, type ColorToken, useTheme } from '@/theme';
import {
  GameHeader,
  GameIcon,
  type GameIconName,
  PixelCharacter,
  type PixelCharacterProps,
  Screen,
  SegmentedTabs,
  Text,
  TextLink,
  useBob,
} from '@/ui';

export type NotificationKind = 'streak' | 'mission' | 'follower' | 'achievement' | 'ranking';

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  /** O grupo do aviso ("Hoje", "Ontem"); os itens chegam na ordem. */
  day: string;
  title: string;
  when: string;
  read: boolean;
};

export type NotificationsScreenProps = {
  items: readonly NotificationItem[];
  onMarkAllRead: () => void;
  onOpenSettings: () => void;
  onOpenItem?: (id: string) => void;
  onBack?: () => void;
  /** O personagem do "Tudo em dia". */
  look?: PixelCharacterProps['look'];
};

const KIND: Record<NotificationKind, { icon: GameIconName; color: ColorToken }> = {
  streak: { icon: 'flag', color: 'streak' },
  follower: { icon: 'people', color: 'follower' },
  mission: { icon: 'target', color: 'achievement' },
  achievement: { icon: 'achievements', color: 'points' },
  ranking: { icon: 'star', color: 'reading' },
};

const DEFAULT_LOOK = { skinTone: 1, hairStyle: 1, hairColor: 1 };

// S22 Notificações (Notificacoes.dc.html): só a tela, com os avisos que quem chama passar.
export function NotificationsScreen({
  items,
  onMarkAllRead,
  onOpenSettings,
  onOpenItem,
  onBack,
  look = DEFAULT_LOOK,
}: NotificationsScreenProps) {
  const styles = useStyles();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unread = items.filter((i) => !i.read);
  const shown = filter === 'all' ? items : unread;
  return (
    <Screen
      scroll
      density="game"
      header={
        <GameHeader
          title={settingsText.notificationsTitle}
          back={
            onBack
              ? { accessibilityLabel: settingsText.notificationsBack, onPress: onBack }
              : undefined
          }
          settings={{
            accessibilityLabel: settingsText.notificationsSettings,
            onPress: onOpenSettings,
          }}
        />
      }
    >
      <View style={styles.filter}>
        <SegmentedTabs
          variant="pill"
          accessibilityLabel={settingsText.filter}
          selected={filter}
          onChange={setFilter}
          tabs={[
            { key: 'all', label: settingsText.all },
            { key: 'unread', label: settingsText.unread(unread.length) },
          ]}
        />
        <TextLink label={settingsText.markAllRead} onPress={onMarkAllRead} variant="noteBold" />
      </View>
      {shown.length === 0 ? (
        <CaughtUp look={look} />
      ) : (
        <View style={styles.list}>
          {shown.map((item, i) => (
            <Fragment key={item.id}>
              {item.day !== shown[i - 1]?.day ? (
                <Text
                  variant="fineBlack"
                  color="textSecondary"
                  accessibilityRole="header"
                  style={styles.day}
                >
                  {item.day}
                </Text>
              ) : null}
              <Notice item={item} onPress={() => onOpenItem?.(item.id)} />
            </Fragment>
          ))}
        </View>
      )}
    </Screen>
  );
}

function CaughtUp({ look }: { look: PixelCharacterProps['look'] }) {
  const styles = useStyles();
  const theme = useTheme();
  const bob = useBob();
  return (
    <View style={styles.empty}>
      <Animated.View style={bob}>
        <PixelCharacter look={look} width={theme.size.noticeCharacter} />
      </Animated.View>
      <Text variant="price" accessibilityRole="header">
        {settingsText.allCaughtUp}
      </Text>
      <Text variant="lead" color="textSecondary">
        {settingsText.allCaughtUpHint}
      </Text>
    </View>
  );
}

function Notice({ item, onPress }: { item: NotificationItem; onPress: () => void }) {
  const styles = useStyles();
  const theme = useTheme();
  const kind = KIND[item.kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={settingsText.notification(item)}
      onPress={onPress}
      style={[styles.item, item.read && styles.read]}
    >
      <View style={[styles.icon, { backgroundColor: theme.color[kind.color] }]}>
        <GameIcon name={kind.icon} size={ICON} strokeWidth={2.3} />
      </View>
      <View style={styles.texts}>
        <Text variant={item.read ? 'noticeRead' : 'noticeNew'}>{item.title}</Text>
        <Text variant="footnote" color="textSecondary">
          {item.when}
        </Text>
      </View>
      {item.read ? <View style={styles.noDot} /> : <View testID="unread-dot" style={styles.dot} />}
    </Pressable>
  );
}

const ICON = 20;

const useStyles = makeStyles((t) => ({
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[8],
  },
  list: { gap: t.space[8] },
  // no protótipo o título fica a 2 do primeiro aviso do dia, não aos 8 da lista
  day: {
    marginTop: t.size.listGap,
    marginHorizontal: t.space[4],
    marginBottom: t.size.tabCenterGap - t.space[8],
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[12],
    minHeight: t.touchTarget,
    padding: t.space[12],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.rankRow,
    boxShadow: t.shadow.card,
  },
  read: { backgroundColor: t.color.noticeRead },
  icon: {
    width: t.size.noticeIcon,
    height: t.size.noticeIcon,
    borderRadius: t.radius.tile,
    borderWidth: t.size.sealBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.gameSmall,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, minWidth: 0, gap: t.size.tagPaddingV },
  noDot: { width: t.size.noticeDot },
  dot: {
    width: t.size.noticeDot,
    height: t.size.noticeDot,
    marginTop: t.size.noticeDotTop,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.primary,
  },
  empty: { alignItems: 'center', gap: t.space[12], paddingTop: t.size.noticeEmptyTop },
}));
