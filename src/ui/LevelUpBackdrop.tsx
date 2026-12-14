import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { useReduceMotion } from './useReduceMotion';

// Os 12 raios de SubiuNivel.dc.html, no quadro de 300 × 300 com o centro em 150, 150.
const RAYS = [
  'M150 150 L320.0 150.0 L316.6 183.8Z',
  'M150 150 L297.2 235.1 L277.4 262.6Z',
  'M150 150 L234.9 297.3 L203.9 311.2Z',
  'M150 150 L149.8 320.0 L116.0 316.6Z',
  'M150 150 L64.8 297.1 L37.2 277.2Z',
  'M150 150 L2.6 234.7 L-11.3 203.7Z',
  'M150 150 L-20.0 149.6 L-16.5 115.8Z',
  'M150 150 L3.0 64.6 L22.9 37.1Z',
  'M150 150 L65.5 2.5 L96.5 -11.3Z',
  'M150 150 L150.6 -20.0 L184.4 -16.5Z',
  'M150 150 L235.6 3.1 L263.1 23.0Z',
  'M150 150 L297.6 65.7 L311.4 96.7Z',
];
const RAYS_BOX = 300;

// 14 confetes, a 8 + 27 × i do canto, com o atraso de 0 a 0,56 s que se repete de 5 em 5.
const CONFETTI_COUNT = 14;
const CONFETTI_STEP = 27;
const CONFETTI_LEFT = 8;
const CONFETTI_DELAYS = 5;
const CONFETTI_DELAY_MS = 140;
const CONFETTI_START = -20;
const CONFETTI_TURN = 540;
const FULL_TURN = 360;

function Rays() {
  const theme = useTheme();
  const styles = useStyles();
  const reduceMotion = useReduceMotion();
  const turn = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(turn);
      turn.value = 0;
      return;
    }
    turn.value = withRepeat(
      withTiming(FULL_TURN, { duration: theme.motion.rays, easing: Easing.linear }),
      -1,
    );
    return () => cancelAnimation(turn);
  }, [reduceMotion, turn, theme.motion.rays]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const size = theme.size.levelUpRays;
  return (
    <Animated.View testID="level-up-rays" style={[styles.rays, spin]}>
      <Svg width={size} height={size} viewBox={`0 0 ${RAYS_BOX} ${RAYS_BOX}`}>
        <G fill={theme.color.rays}>
          {RAYS.map((d) => (
            <Path key={d} d={d} />
          ))}
        </G>
      </Svg>
    </Animated.View>
  );
}

function Piece({ index }: { index: number }) {
  const theme = useTheme();
  const styles = useStyles();
  const fall = useSharedValue(0);

  useEffect(() => {
    fall.value = withDelay(
      (index % CONFETTI_DELAYS) * CONFETTI_DELAY_MS,
      withTiming(1, { duration: theme.motion.confetti, easing: Easing.in(Easing.quad) }),
    );
    return () => cancelAnimation(fall);
  }, [fall, index, theme.motion.confetti]);

  const drop = useAnimatedStyle(() => ({
    opacity: 1 - fall.value,
    transform: [
      {
        translateY: CONFETTI_START + (theme.size.confettiFall - CONFETTI_START) * fall.value,
      },
      { rotate: `${CONFETTI_TURN * fall.value}deg` },
    ],
  }));
  const color = theme.confetti[index % theme.confetti.length];
  return (
    <Animated.View
      testID="level-up-confetti"
      style={[
        styles.piece,
        { left: CONFETTI_LEFT + CONFETTI_STEP * index, backgroundColor: color },
        drop,
      ]}
    />
  );
}

/**
 * O fundo do Subiu de nível (SubiuNivel.dc.html): os raios amarelos girando atrás do personagem
 * e o confete caindo uma vez. Com "reduzir movimento", os raios ficam parados e não há confete.
 * Só decorativo: fora do leitor de tela.
 */
export function LevelUpBackdrop() {
  const reduceMotion = useReduceMotion();
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={StyleSheet.absoluteFill}
    >
      <Rays />
      {reduceMotion
        ? null
        : Array.from({ length: CONFETTI_COUNT }, (_, index) => <Piece key={index} index={index} />)}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  rays: {
    position: 'absolute',
    top: t.size.levelUpRaysTop,
    alignSelf: 'center',
    width: t.size.levelUpRays,
    height: t.size.levelUpRays,
  },
  piece: {
    position: 'absolute',
    top: 0,
    width: t.size.confetti,
    height: t.size.confetti,
  },
}));
