import { useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { texts } from '@/content/pt-BR';
import { makeStyles, useTheme } from '@/theme';
import { Text, useReduceMotion } from '@/ui';

// Medidas do pergaminho que desenrola, em pixels do protótipo (Carta.dc.html, fase "envelope").
const BOX = { width: 280, height: 300 } as const;
const PAPER = {
  inset: 22,
  top: 16,
  paddingV: 26,
  paddingH: 20,
  ink: 9,
  line: 8,
  field: 34,
} as const;
const ROLL = 32;
const ROLL_TRAVEL = 118; // a distância que cada rolo anda até o pergaminho abrir
const RISE = { y: 230, scale: 0.3 } as const;
const GROW = 0.35; // o pergaminho cresce 35 % e some quando a questão entra
// Partes da animação de 1,6 s do protótipo (.scrollup, .unroll, .growout), em fração do total.
const PHASES = { rise: 0.35, unrollFrom: 0.38, unrollTo: 0.8, growFrom: 0.85 } as const;
const LINES = ['92%', '80%', '88%'] as const;
const FIRST_FIELD_GAP = 10; // o margin-top do primeiro campo
const SKIP = { bottom: 28, paddingH: 18 } as const; // o "Pular animação"
const LINE_RADIUS = 2;

export type ScrollUnrollProps = { onDone: () => void };

/**
 * O pergaminho que sobe, desenrola e vira a questão (Carta, S07). A questão entra no fim ou no
 * "Pular animação"; com "reduzir movimento", a troca é direta, sem desenho. Cobre a tela toda,
 * cabeçalho incluído, como o .dim do protótipo.
 */
export function ScrollUnroll({ onDone }: ScrollUnrollProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const done = useRef(onDone);
  done.current = onDone;
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    done.current();
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const total = theme.motion.scrollUnroll;
  const rise = useSharedValue(0);
  const unroll = useSharedValue(0);
  const grow = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      finishRef.current();
      return undefined;
    }
    rise.value = withTiming(1, {
      duration: total * PHASES.rise,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
    unroll.value = withDelay(
      total * PHASES.unrollFrom,
      withTiming(1, {
        duration: total * (PHASES.unrollTo - PHASES.unrollFrom),
        easing: Easing.bezier(0.3, 0, 0.2, 1),
      }),
    );
    grow.value = withDelay(
      total * PHASES.growFrom,
      withTiming(1, { duration: total * (1 - PHASES.growFrom), easing: Easing.in(Easing.ease) }),
    );
    const timer = setTimeout(() => finishRef.current(), theme.motion.scrollSwap);
    return () => clearTimeout(timer);
  }, [reduceMotion, total, theme.motion.scrollSwap, rise, unroll, grow]);

  const riseStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: RISE.y * (1 - rise.value) },
      { scale: RISE.scale + (1 - RISE.scale) * rise.value },
    ],
  }));
  const growStyle = useAnimatedStyle(() => ({
    opacity: 1 - grow.value,
    transform: [{ scale: 1 + GROW * grow.value }],
  }));
  const paperStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 0.04 + 0.96 * unroll.value }],
  }));
  const topStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ROLL_TRAVEL * (1 - unroll.value) }],
  }));
  const bottomStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -ROLL_TRAVEL * (1 - unroll.value) }],
  }));

  if (reduceMotion) return null;

  return (
    // o voltar do Android (onRequestClose) só pula a animação, como o "Pular animação"; não sai do bloco
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={finish}>
      <View style={styles.root}>
        <View style={styles.scrim} />
        <Animated.View
          accessible
          accessibilityLabel={texts.block.unrolling}
          accessibilityLiveRegion="polite"
          style={[styles.box, riseStyle]}
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, growStyle]}
            importantForAccessibility="no-hide-descendants"
          >
            <Animated.View testID="scroll-paper" style={[styles.paper, paperStyle]}>
              <View style={styles.ink} />
              {LINES.map((width) => (
                <View key={width} style={[styles.line, { width }]} />
              ))}
              <View style={[styles.field, styles.firstField]} />
              <View style={styles.field} />
            </Animated.View>
            <Animated.View style={[styles.roll, styles.rollTop, topStyle]}>
              <RollShade />
            </Animated.View>
            <Animated.View style={[styles.roll, styles.rollBottom, bottomStyle]}>
              <RollShade />
            </Animated.View>
          </Animated.View>
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={texts.block.skipAnimation}
          onPress={finish}
          style={styles.skip}
        >
          <Text variant="noteBold" color="onDark">
            {texts.block.skipAnimation}
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/** O degradê do rolo (linear-gradient do protótipo), por baixo do contorno. */
function RollShade() {
  const theme = useTheme();
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} accessible={false}>
      <Defs>
        <LinearGradient id="scroll-roll" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={theme.parchment.rollLight} />
          <Stop offset="1" stopColor={theme.parchment.rollDark} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#scroll-roll)" />
    </Svg>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // rgba(2, 41, 64, .6) do protótipo: o marinho do texto a 60 %
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: t.color.text, opacity: 0.6 },
  box: { width: BOX.width, height: BOX.height },
  paper: {
    position: 'absolute',
    left: PAPER.inset,
    right: PAPER.inset,
    top: PAPER.top,
    bottom: PAPER.top,
    backgroundColor: t.parchment.paper,
    borderLeftWidth: t.size.gameBorder,
    borderRightWidth: t.size.gameBorder,
    borderColor: t.parchment.rollOutline,
    paddingVertical: PAPER.paddingV,
    paddingHorizontal: PAPER.paddingH,
    gap: t.space[12],
    boxShadow: t.shadow.gameStrong,
  },
  ink: {
    height: PAPER.ink,
    width: '60%',
    backgroundColor: t.parchment.ink,
    borderRadius: LINE_RADIUS,
  },
  line: { height: PAPER.line, backgroundColor: t.parchment.line, borderRadius: LINE_RADIUS },
  field: {
    height: PAPER.field,
    width: '100%',
    borderRadius: t.space[8],
    backgroundColor: t.parchment.field,
    borderWidth: t.size.alternativeBorder,
    borderColor: t.parchment.line,
  },
  firstField: { marginTop: FIRST_FIELD_GAP },
  roll: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: ROLL,
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.parchment.rollOutline,
    overflow: 'hidden',
    boxShadow: t.shadow.gameStrong,
  },
  rollTop: { top: 0 },
  rollBottom: { bottom: 0 },
  // 44 no protótipo; 48 pelo toque mínimo do CLAUDE.md
  skip: {
    position: 'absolute',
    bottom: SKIP.bottom,
    alignSelf: 'center',
    minHeight: t.touchTarget,
    paddingHorizontal: SKIP.paddingH,
    justifyContent: 'center',
    borderRadius: t.radius.pill,
    borderWidth: t.size.alternativeBorder,
    borderColor: t.color.onDark,
  },
}));
