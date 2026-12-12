import { useEffect, useState } from 'react';
import { Easing, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '../theme/useTheme';
import { useReduceMotion } from './useReduceMotion';

// A animação roda na thread de UI; o JS só recebe o inteiro quando ele muda.
// Anda do valor mostrado até o novo, então uma correção do servidor nunca passa por zero.
export function useAnimatedNumber(value: number, duration?: number): number {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(value);
  const [shown, setShown] = useState(value);
  const ms = duration ?? theme.motion.medium;
  const [x1, y1, x2, y2] = theme.motion.easing;

  useEffect(() => {
    if (reduceMotion) {
      progress.value = value;
      setShown(value);
      return;
    }
    progress.value = withTiming(value, { duration: ms, easing: Easing.bezier(x1, y1, x2, y2) });
  }, [value, ms, reduceMotion, progress, x1, y1, x2, y2]);

  useAnimatedReaction(
    () => Math.round(progress.value),
    (current, previous) => {
      if (current !== previous) scheduleOnRN(setShown, current);
    },
  );

  return reduceMotion ? value : shown;
}
