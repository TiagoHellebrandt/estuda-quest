import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Badge, Button, Card, ProgressBar, Text } from '@/ui';

import type { MissionView } from '../hooks/useMissions';

export type MissionCardProps = {
  item: MissionView;
  claiming: boolean;
  onClaim: () => void;
};

/** Uma missão do dia: título, progresso e, quando concluída, o resgate do XP. */
export function MissionCard({ item, claiming, onClaim }: MissionCardProps) {
  const styles = useStyles();
  const { mission, value, done, claimed, claimable, xpGained } = item;
  const t = texts.missions;
  return (
    <Card variant="game" tone="surface" style={styles.card}>
      <Text variant="subtitle">{mission.title}</Text>
      <ProgressBar
        value={value}
        max={mission.target}
        tone={done ? 'success' : 'primary'}
        accessibilityLabel={t.progressA11y(mission.title, value, mission.target)}
      />
      <View style={styles.row}>
        <Text color="textSecondary">{t.progress(value, mission.target)}</Text>
        <Text>{t.reward(mission.rewardXp)}</Text>
      </View>
      {claimed ? (
        <View style={styles.row}>
          <Badge
            tone="points"
            icon="checkmark-circle"
            label={t.claimed}
            accessibilityLabel={t.claimedA11y(mission.title)}
          />
          {xpGained ? <Text variant="subtitle">{t.gained(xpGained)}</Text> : null}
        </View>
      ) : done && claimable ? (
        <Button
          variant="game"
          icon="gift"
          label={t.claim(mission.rewardXp)}
          accessibilityLabel={t.claimA11y(mission.rewardXp, mission.title)}
          disabled={claiming}
          onPress={onClaim}
        />
      ) : done ? (
        <Badge
          tone="points"
          icon="checkmark-circle"
          label={t.done}
          accessibilityLabel={t.doneA11y(mission.title)}
        />
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[12] },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
}));
