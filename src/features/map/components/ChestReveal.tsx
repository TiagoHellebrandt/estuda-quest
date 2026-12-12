import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import { mapText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { useReduceMotion } from '../../../ui/useReduceMotion';

export type ChestRevealProps = {
  blockIndex: number;
  onDone: () => void;
};

// O baú abre (300 ms), o pergaminho sobe (600 ms) e a questão entra no lugar dele.
// Com reduzir movimento, a troca é direta: onDone na hora, sem desenho.
export function ChestReveal({ blockIndex, onDone }: ChestRevealProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const [phase, setPhase] = useState<'chest' | 'scroll'>('chest');
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (reduceMotion) {
      done.current();
      return;
    }
    const open = setTimeout(() => setPhase('scroll'), theme.motion.medium);
    const finish = setTimeout(() => done.current(), theme.motion.medium + theme.motion.celebration);
    return () => {
      clearTimeout(open);
      clearTimeout(finish);
    };
  }, [reduceMotion, theme.motion.medium, theme.motion.celebration]);

  if (reduceMotion) return null;

  return (
    <View
      accessible
      accessibilityLabel={mapText.opening(blockIndex)}
      accessibilityLiveRegion="polite"
      style={styles.stage}
    >
      {phase === 'chest' ? (
        <Animated.View
          testID="chest-closed"
          entering={ZoomIn.duration(theme.motion.fast)}
          style={styles.chest}
        >
          <View style={styles.lid} />
          <Ionicons name="star" size={32} color={theme.color.text} />
        </Animated.View>
      ) : (
        <Animated.View
          testID="scroll"
          entering={FadeInUp.duration(theme.motion.celebration)}
          style={styles.scroll}
        >
          <Ionicons name="document-text" size={40} color={theme.color.text} />
        </Animated.View>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.color.celebration,
  },
  chest: {
    width: t.touchTarget * 2.5,
    height: t.touchTarget * 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.color.accent,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.chip,
    boxShadow: t.shadow.gameStrong,
  },
  lid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: t.space[32],
    backgroundColor: t.color.streak,
    borderTopLeftRadius: t.radius.chip,
    borderTopRightRadius: t.radius.chip,
  },
  scroll: {
    width: t.touchTarget * 4.5,
    height: t.touchTarget * 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.map.path,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.gameStrong,
  },
}));
