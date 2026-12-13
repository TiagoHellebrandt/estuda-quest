import { texts } from '@/content/pt-BR';
import { ACHIEVEMENT_RULES } from '@/domain/achievements';
import type { AchievementCode } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Badge, Card, Text } from '@/ui';

export type AchievementBadgesProps = {
  unlocked: ReadonlySet<AchievementCode>;
  /** Na aba Conquistas o título já está no cabeçalho. */
  titled?: boolean;
};

/** Os três selos do perfil (S15): a conquista liberada aparece cheia; as outras, com cadeado. */
export function AchievementBadges({ unlocked, titled = true }: AchievementBadgesProps) {
  const styles = useStyles();
  return (
    <Card style={styles.card}>
      {titled ? <Text variant="subtitle">{texts.achievements.title}</Text> : null}
      {ACHIEVEMENT_RULES.map(({ code }) => {
        const name = texts.achievements.names[code];
        const isUnlocked = unlocked.has(code);
        return (
          <Badge
            key={code}
            tone="achievement"
            icon="trophy"
            label={name}
            locked={!isUnlocked}
            accessibilityLabel={
              isUnlocked
                ? texts.achievements.unlockedA11y(name)
                : texts.achievements.lockedA11y(name)
            }
          />
        );
      })}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[12] },
}));
