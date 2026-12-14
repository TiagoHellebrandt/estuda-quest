import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { dayMonth } from '@/domain/time';
import { makeStyles, useTheme } from '@/theme';
import { Button, GameIcon, Sheet, Text } from '@/ui';

import type { AchievementCard } from '../hooks/useAchievements';
import { ACHIEVEMENT_LOOK } from './AchievementCard';

export type AchievementDetailsProps = { card: AchievementCard | null; onClose: () => void };

/**
 * Os detalhes da conquista, na folha de Conquistas.dc.html: o selo grande, a meta, o dia em que
 * saiu (ou o progresso) e o que ela libera. A animação não repete: cada conquista anima uma vez.
 */
export function AchievementDetails({ card, onClose }: AchievementDetailsProps) {
  const styles = useStyles();
  const theme = useTheme();
  const t = texts.achievements;
  if (!card) return null;
  const look = ACHIEVEMENT_LOOK[card.code];
  const unlocked = card.state === 'unlocked';
  return (
    <Sheet visible title={t.names[card.code]} closeLabel={t.sheetCloseA11y} onClose={onClose}>
      <View style={styles.body}>
        <View
          testID="achievement-sheet-badge"
          style={[
            styles.badge,
            { backgroundColor: theme.color[unlocked ? look.tone : 'achievementIdleBadge'] },
          ]}
        >
          <GameIcon
            testID="achievement-sheet-icon"
            name={look.icon}
            size={theme.size.achievementSheetIcon}
            color={unlocked ? 'text' : 'achievementIdleIcon'}
            strokeWidth={2.2}
          />
        </View>
        <Text variant="sheetText" color="textSecondary" style={styles.center}>
          {t.goals[card.code]}
        </Text>
        <Text variant="label" style={styles.center}>
          {unlocked
            ? t.sheetUnlocked(...dayMonth(card.day))
            : t.sheetProgress(card.current, card.target)}
        </Text>
        <View style={styles.reward}>
          <GameIcon
            name="profile"
            size={theme.size.achievementRewardIcon}
            color="text"
            strokeWidth={2.1}
          />
          <View style={styles.rewardText}>
            <Text variant="captionStrong">{t.rewardLabel}</Text>
            <Text variant="caption">{t.rewards[card.code]}</Text>
          </View>
        </View>
      </View>
      <Button
        variant="secondary"
        label={t.sheetClose}
        accessibilityLabel={t.sheetClose}
        onPress={onClose}
      />
    </Sheet>
  );
}

const useStyles = makeStyles((t) => ({
  body: { alignItems: 'center', gap: t.space[12] },
  // como no cartão: o .gm do protótipo soma a borda ao selo
  badge: {
    width: t.size.achievementSheetBadge + 2 * t.size.gameBorder,
    height: t.size.achievementSheetBadge + 2 * t.size.gameBorder,
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  rewardText: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[4], flex: 1 },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[8],
    alignSelf: 'stretch',
    backgroundColor: t.color.background,
    borderRadius: t.radius.alternative,
    paddingVertical: t.size.levelUpCardPaddingV,
    paddingHorizontal: t.size.planGap,
  },
}));
