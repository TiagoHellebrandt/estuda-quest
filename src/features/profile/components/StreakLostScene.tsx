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

import { texts } from '@/content/pt-BR';
import type { Avatar } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import {
  Button,
  CLOUD_ROWS,
  DROP_ROWS,
  PixelArt,
  PixelCharacter,
  Takeover,
  Text,
  useReduceMotion,
} from '@/ui';

export type StreakLostSceneProps = {
  visible: boolean;
  avatar: Avatar;
  /** Dias que faltam para o selo de fogo (STREAK_7); null se o aluno já ganhou o selo. */
  fireBadgeDays: number | null;
  onStart: () => void;
  onClose: () => void;
};

const RAIN_DROPS = 7;
/** Cada gota começa 0,17 s mais adiantada (animation-delay negativo do protótipo). */
const RAIN_STAGGER_MS = 170;

/**
 * S16 Streak perdido em tela cheia (StreakPerdido.dc.html): céu fechado com a nuvem e a chuva, o
 * personagem triste ao lado da gota apagada soltando fumaça e, embaixo, a folha branca com o aviso,
 * o selo de fogo e "Começar um novo streak hoje". Com reduzir movimento, a chuva para e a fumaça
 * some, como o `.rm` do protótipo. A cena é decorativa: o sentido está no texto.
 */
export function StreakLostScene({
  visible,
  avatar,
  fireBadgeDays,
  onStart,
  onClose,
}: StreakLostSceneProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const { lostScene } = theme;
  return (
    <Takeover visible={visible} onRequestClose={onClose} tone="rain">
      <View style={styles.root}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.scene}
        >
          <View style={styles.ground} />
          <View style={styles.stage}>
            <View testID="lost-cloud" style={styles.cloud}>
              <PixelArt
                rows={CLOUD_ROWS}
                pixel={theme.size.lostCloudPixel}
                colors={{ Q: lostScene.cloudEdge, Z: lostScene.cloud }}
              />
              {Array.from({ length: RAIN_DROPS }, (_, i) => (
                <RainDrop key={i} index={i} still={reduceMotion} />
              ))}
            </View>
            <View style={styles.drop}>
              {reduceMotion ? null : (
                <>
                  <Smoke offset={0} />
                  <Smoke offset={1} />
                </>
              )}
              <View style={styles.dropArt}>
                <PixelArt
                  rows={DROP_ROWS}
                  pixel={theme.size.lostDropPixel}
                  colors={{
                    o: theme.pixel.outline,
                    Z: theme.pixel.dropLight,
                    g: theme.pixel.dropDark,
                  }}
                />
              </View>
            </View>
            <View style={styles.character}>
              <PixelCharacter look={avatar} width={theme.size.lostCharacter} sad />
            </View>
          </View>
        </View>
        <View style={styles.sheet}>
          <Text variant="title" accessibilityRole="header">
            {texts.streak.lostScene.title}
          </Text>
          <Text variant="hintBody" color="textSecondary">
            {texts.streak.lostScene.message}
          </Text>
          {fireBadgeDays !== null ? (
            <View style={styles.tiles}>
              <View style={styles.tile}>
                <Text variant="footnote" color="textSecondary">
                  {texts.streak.lostScene.fireBadge}
                </Text>
                <Text variant="lostNumber">{texts.streak.short(fireBadgeDays)}</Text>
              </View>
            </View>
          ) : null}
          <Text variant="fine" color="textSecondary">
            {texts.streak.lostScene.clock}
          </Text>
          <Button
            variant="streak"
            label={texts.streak.lostScene.start}
            accessibilityLabel={texts.streak.lostScene.start}
            onPress={onStart}
          />
        </View>
      </View>
    </Takeover>
  );
}

/** Uma gota de chuva: cai e some (0,9 s), cada uma com um atraso, como no protótipo. */
function RainDrop({ index, still }: { index: number; still: boolean }) {
  const styles = useStyles();
  const theme = useTheme();
  const fall = useSharedValue(0);
  useEffect(() => {
    if (still) {
      cancelAnimation(fall);
      fall.value = 0;
      return;
    }
    const duration = theme.motion.rain;
    fall.value = ((index * RAIN_STAGGER_MS) % duration) / duration;
    fall.value = withTiming(
      1,
      { duration: duration * (1 - fall.value), easing: Easing.linear },
      (finished) => {
        // fechada antes da primeira queda: nada de repetir num valor que ninguém mais usa
        if (!finished) return;
        fall.value = 0;
        fall.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
      },
    );
    return () => cancelAnimation(fall);
  }, [still, index, fall, theme.motion.rain]);
  const animated = useAnimatedStyle(() => ({
    opacity: 1 - fall.value,
    transform: [{ translateY: fall.value * theme.size.lostRainFall }],
  }));
  return (
    <Animated.View
      testID="rain-drop"
      style={[
        styles.rain,
        { left: theme.size.lostRainX + index * theme.size.lostRainStep },
        animated,
      ]}
    />
  );
}

/** A fumaça da gota apagada: sobe, cresce e some (2,4 s); a segunda vem 1,2 s depois. */
function Smoke({ offset }: { offset: 0 | 1 }) {
  const styles = useStyles();
  const theme = useTheme();
  const rise = useSharedValue(0);
  useEffect(() => {
    const duration = theme.motion.smoke;
    rise.value = withDelay(
      (offset * duration) / 2,
      withRepeat(withTiming(1, { duration, easing: Easing.out(Easing.quad) }), -1),
    );
    return () => cancelAnimation(rise);
  }, [offset, rise, theme.motion.smoke]);
  // os quadros do @keyframes smoke: de scale .6 e opacidade .7 a scale 1.4 e 0
  const animated = useAnimatedStyle(() => ({
    opacity: 0.7 * (1 - rise.value),
    transform: [
      { translateY: -rise.value * theme.size.lostSmokeRise },
      { scale: 0.6 + rise.value * 0.8 },
    ],
  }));
  return (
    <Animated.View
      testID="lost-smoke"
      style={[styles.smoke, offset === 1 ? styles.smokeSecond : null, animated]}
    />
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  // a cena vai de borda a borda; o palco de 390 (o quadro do protótipo) fica no meio dela
  scene: { ...StyleSheet.absoluteFillObject, alignItems: 'center' },
  stage: { width: t.size.lostStage, flex: 1 },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: t.size.lostGround,
    bottom: 0,
    backgroundColor: t.lostScene.ground,
    borderTopWidth: t.size.lostGroundEdge,
    borderTopColor: t.lostScene.groundEdge,
  },
  cloud: { position: 'absolute', left: t.size.lostCloudX, top: t.size.lostCloudY },
  rain: {
    position: 'absolute',
    top: t.size.lostRainY,
    width: t.size.lostRainWidth,
    height: t.size.lostRainHeight,
    backgroundColor: t.lostScene.rain,
  },
  drop: { position: 'absolute', left: t.size.lostDropX, top: t.size.lostDropY },
  dropArt: { marginTop: t.size.lostDropGap },
  smoke: {
    position: 'absolute',
    left: t.space[4],
    top: 0,
    width: t.size.lostSmoke,
    height: t.size.lostSmoke,
    borderRadius: t.radius.pill,
    backgroundColor: t.lostScene.smoke,
  },
  smokeSecond: { left: t.space[4] + t.size.lostSmokeStep, top: t.space[4] },
  character: { position: 'absolute', left: t.size.lostCharacterX, top: t.size.lostCharacterY },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.gameCard,
    borderTopRightRadius: t.radius.gameCard,
    paddingTop: t.size.lostSheetTop,
    paddingBottom: t.size.lostSheetBottom,
    paddingHorizontal: t.size.screenMargin,
    gap: t.space[12],
  },
  // a fileira de quadros do protótipo (display:flex; gap:10px)
  tiles: { flexDirection: 'row', gap: t.size.lostTileGap },
  tile: {
    flex: 1,
    backgroundColor: t.color.background,
    borderRadius: t.radius.alternative,
    paddingVertical: t.size.lostTilePaddingV,
    paddingHorizontal: t.space[12],
  },
}));
