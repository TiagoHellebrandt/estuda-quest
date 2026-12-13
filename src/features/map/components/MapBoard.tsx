import { useEffect } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

import { makeStyles } from '@/theme/makeStyles';
import { useTheme } from '@/theme/useTheme';
import { GameIcon } from '@/ui/GameIcon';
import { PixelCharacter } from '@/ui/PixelCharacter';
import { Text } from '@/ui/Text';
import { useReduceMotion } from '@/ui/useReduceMotion';

import type { Walker } from '../hooks/useWalker';
import { tileFromTouch } from '../logic/board';
import type { ChestState, MapGrid, Point } from '../logic/grid';
import { TRAIL_SEGMENTS, TRAIL_TILE, trailCells } from '../logic/trailMap';
import { PixelSprite } from './PixelSprite';
import {
  FLOWERS,
  LAKES,
  SPRITES,
  SPRITE_SIZE,
  START_LABEL,
  TREES,
  type FlowerColor,
} from './trailScenery';

export type AvatarLook = { skinTone: number; hairStyle: number; hairColor: number };

export type ChestView = {
  state: ChestState;
  /** Número do baú no dia (Block.index). */
  number: number;
  accessibilityLabel: string;
  onPress: () => void;
};

type Props = {
  grid: MapGrid;
  chests: readonly ChestView[];
  walker: Walker;
  avatar: AvatarLook;
  /** Pixels da tela por pixel do mundo do protótipo (largura da tela / 390). */
  scale: number;
  accessibilityLabel: string;
  startLabel: string;
  tagLabel: (chest: ChestView) => string;
  onTapTile: (tile: Point) => void;
};

const CELLS = trailCells();
const FLOWER = 8;
const FLOWER_OFFSET = { x: 12, y: 6 };

/**
 * O mundo do mapa do dia em pixel art, como em Trilha.dc.html: chão em xadrez, trilha com
 * borda, lagos, flores, árvores, os baús com o selo e o personagem. O desenho fica fora do
 * leitor de tela; os baús são botões de 48 dp com o estado na label.
 */
export function MapBoard({
  grid,
  chests,
  walker,
  avatar,
  scale,
  accessibilityLabel,
  startLabel,
  tagLabel,
  onTapTile,
}: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const world = { width: theme.size.mapWidth, height: theme.size.mapHeight };
  const s = (n: number) => n * scale;

  const onPress = (e: GestureResponderEvent) =>
    onTapTile(tileFromTouch(e.nativeEvent.locationX, e.nativeEvent.locationY, s(TRAIL_TILE)));

  // O personagem fica com os pés no meio da casa: 32 × 44, centrado na largura e na base.
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          (walker.x.value * TRAIL_TILE + TRAIL_TILE / 2 - SPRITE_SIZE.hero.width / 2) * scale,
      },
      { translateY: ((walker.y.value + 1) * TRAIL_TILE - SPRITE_SIZE.hero.height) * scale },
    ],
  }));

  const flowerFill: Record<FlowerColor, string> = {
    flowerPink: theme.map.flowerPink,
    flowerYellow: theme.map.flowerYellow,
    flowerWhite: theme.map.flowerWhite,
  };

  return (
    <Pressable
      testID="map-board"
      accessible={false}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{ width: s(world.width), height: s(world.height) }}
    >
      <View
        style={styles.layer}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Svg
          width={s(world.width)}
          height={s(world.height)}
          viewBox={`0 0 ${world.width} ${world.height}`}
          accessible={false}
        >
          <Defs>
            <Pattern
              id="checker"
              patternUnits="userSpaceOnUse"
              width={theme.size.mapCheck * 2}
              height={theme.size.mapCheck * 2}
            >
              <Rect
                width={theme.size.mapCheck * 2}
                height={theme.size.mapCheck * 2}
                fill={theme.map.grass}
              />
              <Rect
                x={theme.size.mapCheck}
                width={theme.size.mapCheck}
                height={theme.size.mapCheck}
                fill={theme.map.grassCheck}
              />
              <Rect
                y={theme.size.mapCheck}
                width={theme.size.mapCheck}
                height={theme.size.mapCheck}
                fill={theme.map.grassCheck}
              />
            </Pattern>
          </Defs>
          <Rect width={world.width} height={world.height} fill="url(#checker)" />
          {TRAIL_SEGMENTS.map(([a, b], i) => (
            <Rect key={`edge-${i}`} {...segment(a, b, 2)} rx={6} fill={theme.map.path} />
          ))}
          {TRAIL_SEGMENTS.map(([a, b], i) => (
            <Rect key={`sand-${i}`} {...segment(a, b, 5)} rx={4} fill={theme.map.pathFill} />
          ))}
          {CELLS.map((c) => (
            <Rect
              key={`stone-${c.x}-${c.y}`}
              x={c.x * TRAIL_TILE + 13}
              y={c.y * TRAIL_TILE + 13}
              width={4}
              height={4}
              fill={theme.map.pathStone}
            />
          ))}
          {LAKES.map((lake) => (
            <Rect
              key={`lake-${lake.left}`}
              x={lake.left}
              y={lake.top}
              width={lake.width}
              height={lake.height}
              rx={lake.width * 0.4}
              ry={lake.height * 0.4}
              fill={theme.map.waterEdge}
            />
          ))}
          {LAKES.map((lake) => (
            <Rect
              key={`water-${lake.left}`}
              x={lake.left + 4}
              y={lake.top + 4}
              width={lake.width - 8}
              height={lake.height - 8}
              rx={lake.width * 0.4 - 4}
              ry={lake.height * 0.4 - 4}
              fill={theme.map.water}
            />
          ))}
          {FLOWERS.flatMap((f) => [
            <Rect
              key={`flower-${f.left}-${f.top}`}
              x={f.left}
              y={f.top}
              width={FLOWER}
              height={FLOWER}
              fill={flowerFill[f.color]}
            />,
            <Rect
              key={`flower2-${f.left}-${f.top}`}
              x={f.left + FLOWER_OFFSET.x}
              y={f.top + FLOWER_OFFSET.y}
              width={FLOWER}
              height={FLOWER}
              fill={flowerFill[f.color]}
            />,
          ])}
        </Svg>
        <Text
          variant="mapTag"
          style={[styles.at, { left: s(START_LABEL.left), top: s(START_LABEL.top) }]}
        >
          {startLabel}
        </Text>
        {TREES.map((tree) => (
          <View
            key={`tree-${tree.left}-${tree.top}`}
            style={[styles.at, { left: s(tree.left), top: s(tree.top), zIndex: tree.top / 3 }]}
          >
            <PixelSprite
              sprite={SPRITES.tree}
              width={s(SPRITE_SIZE.tree.width)}
              height={s(SPRITE_SIZE.tree.height)}
            />
          </View>
        ))}
      </View>
      {grid.chests.map((cell, i) => {
        const chest = chests[i];
        if (!chest) return null;
        return (
          <Chest
            key={`chest-${chest.number}`}
            cell={cell}
            chest={chest}
            tag={tagLabel(chest)}
            scale={scale}
          />
        );
      })}
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.hero,
          {
            width: s(SPRITE_SIZE.hero.width),
            height: s(SPRITE_SIZE.hero.height),
            zIndex: walker.position.y * 10 + 6,
          },
          heroStyle,
        ]}
      >
        <View style={styles.shadow} />
        <PixelCharacter
          look={avatar}
          facing={walker.facing}
          walking={walker.walking}
          width={s(SPRITE_SIZE.hero.width)}
        />
      </Animated.View>
    </Pressable>
  );
}

// Retângulo de um trecho reto da trilha, com `inset` de recuo em cada lado da casa.
function segment(a: Point, b: Point, inset: number) {
  const x = Math.min(a.x, b.x) * TRAIL_TILE + inset;
  const y = Math.min(a.y, b.y) * TRAIL_TILE + inset;
  return {
    x,
    y,
    width: (Math.abs(a.x - b.x) + 1) * TRAIL_TILE - 2 * inset,
    height: (Math.abs(a.y - b.y) + 1) * TRAIL_TILE - 2 * inset,
  };
}

type ChestProps = { cell: Point; chest: ChestView; tag: string; scale: number };

// O baú fica 3 à esquerda da casa (36 de largura numa casa de 30), com o selo 22 acima.
// O botão em volta tem 48 dp, como pede o CLAUDE.md.
function Chest({ cell, chest, tag, scale }: ChestProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const nudge = useSharedValue(0);
  const now = chest.state === 'next';
  const s = (n: number) => n * scale;
  const size = SPRITE_SIZE.chest;
  const touch = Math.max(theme.touchTarget, s(size.width));
  const left = s(cell.x * TRAIL_TILE - 3) - (touch - s(size.width)) / 2;
  const top = s(cell.y * TRAIL_TILE) - (touch - s(size.height)) / 2;

  useEffect(() => {
    if (!now || reduceMotion) {
      cancelAnimation(nudge);
      nudge.value = 0;
      return;
    }
    nudge.value = withRepeat(
      withSequence(withTiming(-6, { duration: 600 }), withTiming(0, { duration: 600 })),
      -1,
    );
    return () => cancelAnimation(nudge);
  }, [now, reduceMotion, nudge]);
  const nudgeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: nudge.value * scale }] }));

  const sprite =
    chest.state === 'opened'
      ? SPRITES.chestDone
      : chest.state === 'next'
        ? SPRITES.chestNow
        : SPRITES.chestLocked;
  const tagStyle =
    chest.state === 'opened'
      ? styles.tagDone
      : chest.state === 'next'
        ? styles.tagNow
        : styles.tagLocked;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={chest.accessibilityLabel}
      onPress={chest.onPress}
      style={[
        styles.chestButton,
        { left, top, width: touch, height: touch, zIndex: (cell.y * TRAIL_TILE) / 3 + 5 },
      ]}
    >
      <View style={{ width: s(size.width), height: s(size.height) }}>
        {now ? (
          <View
            style={[styles.glow, { height: s(16), bottom: s(-8), left: s(-10), right: s(-10) }]}
          />
        ) : null}
        <Animated.View style={nudgeStyle}>
          <PixelSprite sprite={sprite} width={s(size.width)} height={s(size.height)} />
        </Animated.View>
        {chest.state === 'locked' ? (
          <View
            style={[styles.at, { left: s(SPRITE_SIZE.lock.left), top: s(SPRITE_SIZE.lock.top) }]}
          >
            <PixelSprite
              sprite={SPRITES.lock}
              width={s(SPRITE_SIZE.lock.width)}
              height={s(SPRITE_SIZE.lock.height)}
            />
          </View>
        ) : null}
        {chest.state === 'opened' ? (
          <View style={styles.check}>
            <GameIcon name="check" size={14} color="onCelebration" strokeWidth={3.5} />
          </View>
        ) : null}
        <View style={styles.tagRow}>
          <Text variant="mapTag" style={[styles.tag, tagStyle]}>
            {tag}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  layer: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  at: { position: 'absolute' },
  hero: { position: 'absolute', left: 0, top: 0 },
  // a sombra do protótipo: 18% de cada lado, 4 abaixo dos pés, 8 de altura
  shadow: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    bottom: -4,
    height: 8,
    borderRadius: t.radius.pill,
    backgroundColor: t.map.shadow,
    opacity: 0.25,
  },
  chestButton: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    borderRadius: t.radius.pill,
    backgroundColor: t.map.gold,
    opacity: 0.75,
  },
  check: {
    position: 'absolute',
    right: -8,
    top: -8,
    width: t.size.mapCheckBadge,
    height: t.size.mapCheckBadge,
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.map.flowerWhite,
    backgroundColor: t.map.doneCheck,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: { position: 'absolute', top: -22, left: -40, right: -40, alignItems: 'center' },
  tag: {
    paddingVertical: t.size.tagPaddingV,
    paddingHorizontal: t.size.mapTagPaddingH,
    borderRadius: t.radius.pill,
    overflow: 'hidden',
    color: t.map.label,
  },
  tagNow: { backgroundColor: t.map.nowTag },
  tagDone: { backgroundColor: t.map.doneTag },
  tagLocked: { backgroundColor: t.map.lockedTagSurface, color: t.map.lockedTagText },
}));
