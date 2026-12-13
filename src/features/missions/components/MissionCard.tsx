import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { MissionKind } from '@/domain/schemas';
import { makeStyles, useTheme, type ColorToken } from '@/theme';
import { Button, Card, GameIcon, ProgressBar, Text, type GameIconName } from '@/ui';

import type { MissionView } from '../hooks/useMissions';

export type MissionCardProps = {
  item: MissionView;
  claiming: boolean;
  onClaim: () => void;
};

const LOOK: Record<MissionKind, { icon: GameIconName; tile: ColorToken }> = {
  ANSWER_QUESTIONS: { icon: 'doc', tile: 'reading' },
  CORRECT_ANSWERS: { icon: 'target', tile: 'streak' },
  FAST_CORRECT: { icon: 'target', tile: 'points' },
  COMPLETE_BLOCKS: { icon: 'flag', tile: 'points' },
};

/** Uma missão do dia: ícone, selo de XP, progresso e, quando concluída, o resgate. */
export function MissionCard({ item, claiming, onClaim }: MissionCardProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { mission, value, done, claimed, claimable } = item;
  const t = texts.missions;
  const look = LOOK[mission.kind];
  const canClaim = done && claimable && !claimed;
  return (
    <Card variant="panel" style={[styles.card, canClaim && styles.ready]}>
      <View style={styles.head}>
        <View style={[styles.tile, { backgroundColor: theme.color[look.tile] }]}>
          <GameIcon name={look.icon} size={22} strokeWidth={2.3} />
        </View>
        <View style={styles.titles}>
          <Text variant="itemTitle">{mission.title}</Text>
          <Text variant="fine" color="textSecondary" testID={`mission-hint-${mission.id}`}>
            {t.hints[mission.kind]}
          </Text>
        </View>
        <View style={styles.reward}>
          <Text variant="reward" testID={`mission-reward-${mission.id}`}>
            {t.reward(mission.rewardXp)}
          </Text>
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.bar}>
          <ProgressBar
            variant="game"
            value={value}
            max={mission.target}
            tone={done ? 'success' : 'achievement'}
            accessibilityLabel={t.progressA11y(mission.title, value, mission.target)}
          />
        </View>
        <Text variant="fineBold" style={styles.count}>
          {t.progress(value, mission.target)}
        </Text>
      </View>
      {canClaim ? (
        <Button
          variant="claim"
          tall
          label={t.claim(mission.rewardXp)}
          accessibilityLabel={t.claimA11y(mission.rewardXp, mission.title)}
          disabled={claiming}
          onPress={onClaim}
        />
      ) : done ? (
        <View
          accessible
          accessibilityLabel={claimed ? t.claimedA11y(mission.title) : t.doneA11y(mission.title)}
          style={styles.status}
        >
          <GameIcon name="check" size={18} color="success" strokeWidth={3} />
          <Text variant="noteBold" color="success">
            {claimed ? t.claimed : t.done}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.size.listGap },
  // o anel lima do protótipo, por dentro do cartão
  ready: {
    outlineStyle: 'solid',
    outlineWidth: t.size.claimOutline,
    outlineOffset: -t.size.claimOutline,
    outlineColor: t.color.ranking,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[12] },
  // no protótipo o contorno soma por fora dos 44
  tile: {
    width: t.size.missionIcon + 2 * t.size.sealBorder,
    height: t.size.missionIcon + 2 * t.size.sealBorder,
    borderRadius: t.radius.tile,
    borderWidth: t.size.sealBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.gameSmall,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1, minWidth: 0, gap: t.size.tabCenterGap },
  reward: {
    backgroundColor: t.color.points,
    borderRadius: t.radius.pill,
    borderWidth: t.size.sealBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.gameSmall,
    paddingHorizontal: t.size.sealPadding,
    paddingVertical: t.space[4],
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.size.listGap },
  bar: { flex: 1 },
  count: { minWidth: t.size.countWidth, textAlign: 'right' },
  status: { flexDirection: 'row', alignItems: 'center', gap: t.size.pointsGap },
}));
