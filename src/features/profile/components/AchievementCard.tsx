import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { AchievementCode } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import type { ColorToken } from '@/theme';
import { Card, GameIcon, Text, type GameIconName } from '@/ui';

import type { AchievementCard as Card_ } from '../hooks/useAchievements';

/** O selo de cada conquista: estrela, bandeira e documento, como nos protótipos. */
export const ACHIEVEMENT_LOOK: Record<AchievementCode, { icon: GameIconName; tone: ColorToken }> = {
  FIRST_PERFECT_BLOCK: { icon: 'star', tone: 'points' },
  STREAK_7: { icon: 'flag', tone: 'streak' },
  QUESTIONS_100: { icon: 'doc', tone: 'questionsBadge' },
};

/** "11/12" do dia AAAA-MM-DD (São Paulo). */
export const dayMonth = (day: string): [string, string] => [day.slice(8), day.slice(5, 7)];

export type AchievementCardProps = { card: Card_; onPress: () => void };

/**
 * Um cartão da aba Conquistas. Liberada ou começada (Conquistas.dc.html): o selo com contorno, o
 * dia ou o que falta, a barra e a seta que abre os detalhes. Bloqueada e sem começar
 * (ConquistasNovo.dc.html): o selo cinza com o cadeado, a meta e "0 de N", sem toque.
 */
export function AchievementCard({ card, onPress }: AchievementCardProps) {
  const styles = useStyles();
  const theme = useTheme();
  const t = texts.achievements;
  const name = t.names[card.code];
  const look = ACHIEVEMENT_LOOK[card.code];

  if (card.state === 'locked') {
    const count = card.showZero ? t.zeroOf[card.code] : null;
    return (
      <Card
        variant="panel"
        style={styles.card}
        accessibilityLabel={t.lockedCardA11y(t.lockedA11y(name), t.goals[card.code], count)}
      >
        <View testID={`achievement-badge-${card.code}`} style={styles.badge}>
          <GameIcon
            name={look.icon}
            size={theme.size.achievementBadgeIcon}
            color="achievementLockedIcon"
            strokeWidth={2.2}
          />
          <View testID={`achievement-lock-${card.code}`} style={styles.lock}>
            <GameIcon
              name="lock"
              size={theme.size.achievementLockIcon}
              color="textSecondary"
              strokeWidth={2.4}
            />
          </View>
        </View>
        <View style={styles.text}>
          <Text variant="cardTitle">{name}</Text>
          <Text variant="achievementGoal" color="textSecondary">
            {t.goals[card.code]}
          </Text>
          <View style={styles.countRow}>
            <View style={[styles.track, styles.grow]} />
            {count ? (
              <Text variant="miniBold" color="textSecondary">
                {count}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>
    );
  }

  const unlocked = card.state === 'unlocked';
  const status = unlocked
    ? t.unlockedOn(...dayMonth(card.day))
    : t.progress(card.code, card.current, card.target, card.target - card.current);
  const percent = Math.round((card.current / card.target) * 100);
  return (
    <Card
      variant="panel"
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={t.cardA11y(unlocked ? t.unlockedA11y(name) : t.lockedA11y(name), status)}
    >
      <View
        testID={`achievement-badge-${card.code}`}
        style={[
          styles.badge,
          styles.outlined,
          { backgroundColor: theme.color[unlocked ? look.tone : 'achievementIdleBadge'] },
        ]}
      >
        <GameIcon
          testID={`achievement-icon-${card.code}`}
          name={look.icon}
          size={theme.size.achievementBadgeIcon}
          color={unlocked ? 'text' : 'achievementIdleIcon'}
          strokeWidth={2.3}
        />
      </View>
      <View style={styles.text}>
        <Text variant="cardTitle">{name}</Text>
        <Text variant="fine" color="textSecondary">
          {status}
        </Text>
        <View style={styles.track}>
          <View
            testID={`achievement-bar-${card.code}`}
            style={[
              styles.fill,
              {
                width: `${percent}%`,
                backgroundColor: theme.color[unlocked ? 'success' : 'achievement'],
              },
            ]}
          />
        </View>
      </View>
      <GameIcon
        name="chevron"
        size={theme.size.achievementChevron}
        color="textSecondary"
        strokeWidth={2.1}
      />
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.size.profileGap },
  badge: {
    width: t.size.achievementBadge,
    height: t.size.achievementBadge,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // no protótipo o .gm soma a borda de 3 aos 64 do selo (70 por fora)
  outlined: {
    width: t.size.achievementBadge + 2 * t.size.gameBorder,
    height: t.size.achievementBadge + 2 * t.size.gameBorder,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  lock: {
    position: 'absolute',
    right: -t.size.sealBorder,
    bottom: -t.size.sealBorder,
    width: t.size.achievementLock,
    height: t.size.achievementLock,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.surface,
    borderWidth: t.size.sealBorder,
    borderColor: t.color.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: t.size.sealGap },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  grow: { flex: 1 },
  track: {
    height: t.size.achievementBar,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.background,
    overflow: 'hidden',
  },
  fill: { height: '100%' },
}));
