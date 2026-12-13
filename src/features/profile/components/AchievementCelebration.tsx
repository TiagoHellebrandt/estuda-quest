import Animated, { ZoomIn } from 'react-native-reanimated';

import { texts } from '@/content/pt-BR';
import { makeStyles, useTheme } from '@/theme';
import { Button, Card, Icon, Sheet, Text, useReduceMotion } from '@/ui';

import { useCelebration } from '../hooks/useCelebration';

/**
 * S11 Conquista desbloqueada, por cima de qualquer tela. Cada conquista anima uma vez só: o
 * store marca antes de mostrar. Com "reduzir movimento", aparece sem o zoom.
 */
export function AchievementCelebration() {
  const { current, dismiss } = useCelebration();
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  if (!current) return null;
  return (
    <Sheet
      visible
      title={texts.achievements.celebrationTitle}
      closeLabel={texts.achievements.close}
      onClose={dismiss}
    >
      <Animated.View
        key={current}
        entering={reduceMotion ? undefined : ZoomIn.duration(theme.motion.celebration)}
      >
        <Card variant="game" tone="achievement" style={styles.card}>
          <Icon name="trophy" color="onCelebration" size={48} />
          <Text variant="subtitle" color="onCelebration">
            {texts.achievements.names[current]}
          </Text>
          <Text color="onCelebration">{texts.achievements.descriptions[current]}</Text>
        </Card>
      </Animated.View>
      <Text>{texts.achievements.badgeHint}</Text>
      <Button
        label={texts.achievements.continue}
        accessibilityLabel={texts.achievements.continueA11y}
        onPress={dismiss}
      />
    </Sheet>
  );
}

const useStyles = makeStyles((t) => ({
  card: { alignItems: 'center', gap: t.space[8] },
}));
