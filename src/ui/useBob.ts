import { useEffect } from 'react';
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../theme/useTheme';
import { useReduceMotion } from './useReduceMotion';

/**
 * O passo parado do personagem (.bob dos protótipos): sobe 3 dp e volta, em dois passos de 0,55 s.
 * Devolve o estilo animado de um Animated.View; com "reduzir movimento" ou desligado, fica parado.
 */
export function useBob(on = true) {
  const { size, motion } = useTheme();
  const reduceMotion = useReduceMotion();
  const animate = on && !reduceMotion;
  const y = useSharedValue(0);
  useEffect(() => {
    if (!animate) {
      cancelAnimation(y);
      y.value = 0;
      return undefined;
    }
    y.value = withRepeat(
      withSequence(
        withDelay(motion.bob, withTiming(-size.bob, { duration: 0 })),
        withDelay(motion.bob, withTiming(0, { duration: 0 })),
      ),
      -1,
    );
    return () => cancelAnimation(y);
  }, [animate, motion.bob, size.bob, y]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
}
