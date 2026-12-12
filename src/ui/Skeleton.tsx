import { useEffect } from 'react';
import type { DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { useReduceMotion } from './useReduceMotion';

export type SkeletonProps = {
  width: DimensionValue;
  height: number;
  circle?: boolean;
  testID?: string;
};

const DIM = 0.5;

// Forma do conteúdo enquanto carrega. Pulsa na thread de UI; parado com reduzir movimento.
export function Skeleton({ width, height, circle = false, testID }: SkeletonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(opacity);
      opacity.value = 1;
      return;
    }
    opacity.value = withRepeat(
      withTiming(DIM, { duration: theme.motion.celebration * 2 }),
      -1,
      true,
    );
    return () => cancelAnimation(opacity);
  }, [reduceMotion, opacity, theme.motion.celebration]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      testID={testID}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        styles.base,
        { width, height },
        circle && { borderRadius: height / 2 },
        reduceMotion ? styles.still : pulse,
      ]}
    />
  );
}

const useStyles = makeStyles((t) => ({
  base: { backgroundColor: t.color.skeleton, borderRadius: t.radius.card },
  still: { opacity: 1 },
}));
