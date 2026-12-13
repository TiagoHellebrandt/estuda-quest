import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Card, ProgressBar, Text } from '@/ui';

export type LevelCardProps = { level: number; current: number; needed: number };

/** Nível do aluno e quanto XP falta no nível (S15). */
export function LevelCard({ level, current, needed }: LevelCardProps) {
  const styles = useStyles();
  const t = texts.profile;
  return (
    <Card style={styles.card}>
      <Text variant="subtitle">{t.level(level)}</Text>
      <ProgressBar
        value={current}
        max={needed}
        accessibilityLabel={t.xpA11y(level, current, needed)}
      />
      <Text color="textSecondary">{t.xp(current, needed)}</Text>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[8] },
}));
