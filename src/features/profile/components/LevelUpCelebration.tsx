import Animated, { ZoomIn } from 'react-native-reanimated';

import { OUTFIT_NAMES, texts } from '@/content/pt-BR';
import { itemsBetween, OUTFITS } from '@/domain/level';
import { makeStyles, useTheme } from '@/theme';
import { Button, Card, Icon, Sheet, Text, useReduceMotion } from '@/ui';

import { useLevelUp } from '../hooks/useLevelUp';

const LAST_OUTFIT_LEVEL = Math.max(...OUTFITS.map((item) => item.level));

/**
 * S13 Subiu de nível, por cima de qualquer tela: o nível novo, as roupas que a subida libera
 * (todas, quando pula mais de um nível) e o aviso de coleção completa na última. Com "reduzir
 * movimento", aparece sem o zoom.
 */
export function LevelUpCelebration() {
  const { levelUp, dismiss } = useLevelUp();
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  if (levelUp === null) return null;
  const t = texts.levelUp;
  const level = levelUp.to;
  const items = itemsBetween(levelUp.from, level, OUTFITS);
  return (
    <Sheet visible title={t.title} closeLabel={t.close} onClose={dismiss}>
      <Animated.View
        key={level}
        entering={reduceMotion ? undefined : ZoomIn.duration(theme.motion.celebration)}
      >
        <Card variant="game" tone="achievement" style={styles.card}>
          <Icon name="arrow-up-circle" color="onCelebration" size={48} />
          <Text variant="subtitle" color="onCelebration">
            {t.level(level)}
          </Text>
          {items.map((item) => (
            <Text key={item} color="onCelebration">
              {t.newOutfit(OUTFIT_NAMES[item] ?? item)}
            </Text>
          ))}
        </Card>
      </Animated.View>
      {items.length > 0 && level >= LAST_OUTFIT_LEVEL ? <Text>{t.collectionComplete}</Text> : null}
      {items.length > 0 ? null : <Text>{t.allOutfits}</Text>}
      <Button label={t.continue} accessibilityLabel={t.continueA11y} onPress={dismiss} />
    </Sheet>
  );
}

const useStyles = makeStyles((t) => ({
  card: { alignItems: 'center', gap: t.space[8] },
}));
