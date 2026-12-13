import { texts } from '@/content/pt-BR';
import type { StreakView } from '@/domain/streakView';
import { makeStyles } from '@/theme';
import { Button, Card, Icon, Text } from '@/ui';

export type StreakCardProps = {
  current: number;
  view: StreakView;
  online: boolean;
  onRestart: () => void;
};

const STATUS: Record<Exclude<StreakView, 'lost'>, string> = {
  counted: texts.streak.counted,
  pending: texts.streak.pending,
  none: texts.streak.none,
};

/** Cartão de jogo do streak. Com o streak perdido (S16), avisa e leva a um bloco. */
export function StreakCard({ current, view, online, onRestart }: StreakCardProps) {
  const styles = useStyles();
  return (
    <Card variant="game" tone="streak" style={styles.card}>
      <Icon name="flame" color="text" />
      {view === 'lost' ? <Text variant="subtitle">{texts.streak.lostTitle}</Text> : null}
      <Text variant="bodyStrong">{texts.streak.days(current)}</Text>
      <Text>{view === 'lost' ? texts.streak.lostMessage : STATUS[view]}</Text>
      {online ? null : <Text variant="caption">{texts.streak.offline}</Text>}
      {view === 'lost' ? (
        <Button
          label={texts.streak.restart}
          accessibilityLabel={texts.streak.restartA11y}
          onPress={onRestart}
        />
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { alignItems: 'center', gap: t.space[8] },
}));
