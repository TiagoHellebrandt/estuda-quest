import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { settingsText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { Button } from '../../../ui/Button';
import { EmptyState } from '../../../ui/EmptyState';
import type { IconName } from '../../../ui/icons';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';

export type NotificationKind = 'streak' | 'mission' | 'follower' | 'achievement';

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  when: string;
  read: boolean;
};

export type NotificationsScreenProps = {
  items: readonly NotificationItem[];
  onMarkAllRead: () => void;
  onBack?: () => void;
};

const ICON: Record<NotificationKind, IconName> = {
  streak: 'flame',
  mission: 'flag',
  follower: 'person-add',
  achievement: 'trophy',
};

// S22 Notificações: só a tela, com os avisos que quem chama passar.
export function NotificationsScreen({ items, onMarkAllRead, onBack }: NotificationsScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const unread = items.some((i) => !i.read);
  return (
    <Screen scroll>
      <Text variant="title">{settingsText.notificationsTitle}</Text>
      {unread ? (
        <Button
          variant="ghost"
          icon="checkmark-done"
          label={settingsText.markAllRead}
          accessibilityLabel={settingsText.markAllRead}
          onPress={onMarkAllRead}
        />
      ) : null}
      {items.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          title={settingsText.noNotifications}
          message={settingsText.noNotificationsHint}
        />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <View
              key={item.id}
              accessible
              accessibilityLabel={settingsText.notification(item)}
              style={[styles.item, !item.read && styles.unread]}
            >
              <Ionicons
                name={ICON[item.kind]}
                size={24}
                color={theme.color.text}
                accessible={false}
              />
              <View style={styles.texts}>
                <Text variant={item.read ? 'body' : 'bodyStrong'}>{item.title}</Text>
                <Text variant="caption" color="textSecondary">
                  {item.when}
                </Text>
              </View>
              {!item.read ? <View style={styles.dot} /> : null}
            </View>
          ))}
        </View>
      )}
      {onBack ? (
        <Button
          variant="secondary"
          label={settingsText.back}
          accessibilityLabel={settingsText.back}
          onPress={onBack}
        />
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.space[8] },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    minHeight: t.touchTarget,
    padding: t.space[12],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.card,
  },
  unread: { backgroundColor: t.color.selected },
  texts: { flex: 1 },
  dot: {
    width: t.space[8],
    height: t.space[8],
    borderRadius: t.radius.pill,
    backgroundColor: t.color.link,
  },
}));
