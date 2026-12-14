import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Line, RadialGradient, Stop } from 'react-native-svg';

import { texts } from '@/content/pt-BR';
import { makeStyles, useTheme } from '@/theme';
import { Button, PixelArt, PixelCharacter, Text, useReduceMotion } from '@/ui';
import type { CharacterLook } from '@/ui/characterLook';

import { CHEST_SCENE as S, CHEST_SCROLLS_ROWS, chestScrollSpot } from './chestScene';
import { SPRITES } from './trailScenery';

export type ChestRevealProps = {
  blockIndex: number;
  /** Pergaminhos do bloco (5). */
  total: number;
  /** Quantos já saíram do baú: 0 no começo; mais que 0 na volta ao baú no meio do bloco. */
  taken: number;
  subjectName: string;
  avatar?: CharacterLook;
  /** Pegar o próximo pergaminho. Sem ele, o baú fica só de fundo, sem a folha (atrás do pergaminho). */
  onTake?: () => void;
};

const DEFAULT_LOOK: CharacterLook = { skinTone: 1, hairStyle: 0, hairColor: 0 };

/**
 * O baú no chão do mapa (Carta e CartaContinuar, S07): o personagem chega, a folha "Chegou no baú
 * N" abre o baú, e o baú aberto mostra os pergaminhos que faltam com "Pegar o pergaminho N". O
 * pergaminho que desenrola e a questão são da feature block.
 */
export function ChestReveal({
  blockIndex,
  total,
  taken,
  subjectName,
  avatar = DEFAULT_LOOK,
  onTake,
}: ChestRevealProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const [open, setOpen] = useState(taken > 0);
  // O personagem anda até o baú só na chegada; na volta ele já está lá.
  const [walking, setWalking] = useState(taken === 0 && !reduceMotion);
  const arrive = useSharedValue(walking ? S.heroWalk : 0);

  useEffect(() => {
    if (!walking) return undefined;
    arrive.value = withTiming(0, { duration: theme.motion.heroArrive, easing: Easing.linear });
    const timer = setTimeout(() => setWalking(false), theme.motion.heroArrive);
    return () => clearTimeout(timer);
  }, [walking, arrive, theme.motion.heroArrive]);

  const heroStyle = useAnimatedStyle(() => ({ transform: [{ translateY: arrive.value }] }));
  const left = total - taken;
  const showScrolls = open && onTake !== undefined;
  const treeColors = {
    o: theme.map.outline,
    H: theme.map.treeLight,
    G: theme.map.tree,
    T: theme.map.trunk,
  };
  const chestColors = {
    o: theme.map.outline,
    n: theme.map.outline,
    L: theme.map.wood,
    T: theme.map.trunk,
    y: theme.map.gold,
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <View
        style={styles.stage}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Svg width={S.width} height={S.height} style={StyleSheet.absoluteFill} accessible={false}>
          <Defs>
            <RadialGradient id="chest-glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={theme.parchment.chestGlow} stopOpacity={1} />
              <Stop offset="0.7" stopColor={theme.parchment.chestGlow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Line
            x1={S.pathX}
            y1={S.pathTop}
            x2={S.pathX}
            y2={S.height}
            stroke={theme.map.path}
            strokeWidth={S.pathEdge}
            strokeLinecap="round"
          />
          <Line
            x1={S.pathX}
            y1={S.pathTop}
            x2={S.pathX}
            y2={S.height}
            stroke={theme.map.pathFill}
            strokeWidth={S.pathFill}
            strokeLinecap="round"
          />
          <Ellipse
            cx={S.clearing.cx}
            cy={S.clearing.cy}
            rx={S.clearing.rx}
            ry={S.clearing.ry}
            fill={theme.map.pathFill}
          />
          {open ? (
            <Ellipse
              testID="chest-glow"
              cx={S.glow.left + S.glow.width / 2}
              cy={S.glow.top + S.glow.height / 2}
              rx={S.glow.width / 2}
              ry={S.glow.height / 2}
              fill="url(#chest-glow)"
              opacity={S.glow.opacity}
            />
          ) : null}
        </Svg>
        {S.trees.map((tree) => (
          <View
            key={`${tree.left}-${tree.top}`}
            style={[styles.at, { left: tree.left, top: tree.top }]}
          >
            <PixelArt rows={SPRITES.tree.rows} colors={treeColors} pixel={tree.size / 10} />
          </View>
        ))}
        <View
          testID={open ? 'chest-open' : 'chest-closed'}
          style={[styles.at, { left: S.chest.left, top: S.chest.top }]}
        >
          <PixelArt
            rows={open ? SPRITES.chestDone.rows : SPRITES.chestNow.rows}
            colors={chestColors}
            pixel={S.chest.pixel}
          />
          {open ? (
            <View style={StyleSheet.absoluteFill}>
              <PixelArt
                rows={CHEST_SCROLLS_ROWS}
                colors={{ o: theme.map.outline, A: theme.parchment.paper, B: theme.parchment.rod }}
                pixel={S.chest.pixel}
              />
            </View>
          ) : null}
        </View>
        <Animated.View
          testID="chest-hero"
          style={[styles.at, { left: S.hero.left, top: S.hero.top }, heroStyle]}
        >
          <PixelCharacter look={avatar} facing="up" walking={walking} width={S.hero.width} />
        </Animated.View>
      </View>

      {showScrolls ? (
        <View style={styles.stage} pointerEvents="none">
          {Array.from({ length: left }, (_, i) => {
            const spot = chestScrollSpot(i);
            return (
              <View
                key={i}
                testID="chest-scroll"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[
                  styles.scroll,
                  { left: spot.left, top: spot.top, transform: [{ rotate: `${spot.rotate}deg` }] },
                ]}
              >
                <View style={[styles.scrollRod, styles.rodTop]} />
                <View style={styles.scrollPaper} />
                <View style={[styles.scrollRod, styles.rodBottom]} />
              </View>
            );
          })}
          <View style={styles.tag}>
            <Text variant="chestTag">{texts.chest.leftTag(left)}</Text>
          </View>
        </View>
      ) : null}

      {onTake ? (
        <View style={styles.sheet}>
          <Text variant="headerTitle" accessibilityRole="header">
            {open ? texts.chest.left(left) : texts.chest.arrived(blockIndex)}
          </Text>
          <Text variant="sheetText" color="textSecondary">
            {open ? texts.chest.takeHint : texts.chest.inside(total, subjectName)}
          </Text>
          {open ? (
            <Button
              label={texts.chest.take(taken + 1)}
              accessibilityLabel={texts.chest.take(taken + 1)}
              onPress={onTake}
            />
          ) : (
            <Button
              label={texts.chest.open}
              accessibilityLabel={texts.chest.open}
              onPress={() => setOpen(true)}
            />
          )}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // O palco tem a largura do protótipo (390), centralizado; o alto começa abaixo do cabeçalho.
  stage: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: S.width,
    marginLeft: -S.width / 2,
  },
  at: { position: 'absolute' },
  scroll: { position: 'absolute', width: S.scroll.width, height: S.scroll.height },
  scrollRod: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: S.scroll.rod,
    borderRadius: S.scroll.rod / 2,
    backgroundColor: t.parchment.rod,
    borderWidth: t.size.sealBorder,
    borderColor: t.map.outline,
  },
  rodTop: { top: 0 },
  rodBottom: { bottom: 0 },
  scrollPaper: {
    position: 'absolute',
    left: S.scroll.paperInset,
    right: S.scroll.paperInset,
    top: S.scroll.rod,
    bottom: S.scroll.rod,
    backgroundColor: t.parchment.paper,
    borderLeftWidth: t.size.sealBorder,
    borderRightWidth: t.size.sealBorder,
    borderColor: t.map.outline,
  },
  tag: {
    position: 'absolute',
    left: S.tag.left,
    top: S.tag.top,
    backgroundColor: t.color.accent,
    borderRadius: t.radius.chip,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    paddingVertical: t.size.tagPaddingV,
    paddingHorizontal: t.size.mapTagPaddingH,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.gameCard,
    borderTopRightRadius: t.radius.gameCard,
    paddingHorizontal: t.space[20],
    paddingTop: t.space[20],
    paddingBottom: t.space[24],
    gap: t.space[12],
    boxShadow: t.shadow.sheetUp,
  },
}));
