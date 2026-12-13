import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { Avatar } from '../../../ui/Avatar';
import { tileFromTouch } from '../logic/board';
import type { ChestState, MapGrid, Point, Tile } from '../logic/grid';
import type { Walker } from '../hooks/useWalker';

export type AvatarLook = { skinTone: number; hairStyle: number; hairColor: number };

type Props = {
  grid: MapGrid;
  states: readonly ChestState[];
  walker: Walker;
  avatar: AvatarLook;
  avatarLabel: string;
  onTapTile: (tile: Point) => void;
};

const DEFAULT_TILE = 36;

// Desenho do mapa. Fica fora do leitor de tela: quem usa leitor abre os baús pela lista.
export function MapBoard({ grid, states, walker, avatar, avatarLabel, onTapTile }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const [tile, setTile] = useState(DEFAULT_TILE);

  const onLayout = (e: LayoutChangeEvent) => {
    const size = Math.floor(e.nativeEvent.layout.width / grid.width);
    if (size > 0) setTile(size);
  };
  const onPress = (e: GestureResponderEvent) =>
    onTapTile(tileFromTouch(e.nativeEvent.locationX, e.nativeEvent.locationY, tile));

  const tileColor: Record<Tile, string> = {
    grass: theme.map.grass,
    path: theme.map.path,
    tree: theme.map.grass,
    water: theme.map.water,
    chest: theme.map.grass,
  };

  const walkerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: walker.x.value * tile }, { translateY: walker.y.value * tile }],
  }));

  return (
    <Pressable
      testID="map-board"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      onLayout={onLayout}
      onPress={onPress}
      style={[styles.board, { height: grid.height * tile }]}
    >
      {grid.tiles.map((kind, i) => (
        <View
          key={i}
          style={[
            styles.tile,
            {
              width: tile,
              height: tile,
              left: (i % grid.width) * tile,
              top: Math.floor(i / grid.width) * tile,
              backgroundColor: tileColor[kind],
            },
          ]}
        >
          {kind === 'tree' ? (
            <View style={[styles.tree, { width: tile * 0.8, height: tile * 0.8 }]} />
          ) : null}
        </View>
      ))}
      {grid.chests.map((chest, i) => {
        const state = states[i] ?? 'locked';
        return (
          <View
            key={`chest-${i}`}
            style={[
              styles.tile,
              styles.chest,
              state === 'next' && styles.chestNext,
              state === 'opened' && styles.chestOpened,
              { width: tile, height: tile, left: chest.x * tile, top: chest.y * tile },
            ]}
          >
            <Ionicons
              name={state === 'opened' ? 'checkmark' : state === 'next' ? 'star' : 'lock-closed'}
              size={tile * 0.5}
              color={state === 'locked' ? theme.color.onCelebration : theme.color.text}
            />
          </View>
        );
      })}
      <Animated.View style={[styles.walker, { width: tile, height: tile }, walkerStyle]}>
        <Avatar {...avatar} size={tile} facing={walker.facing} accessibilityLabel={avatarLabel} />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  board: { width: '100%', overflow: 'hidden', borderRadius: t.radius.card },
  tile: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  tree: { backgroundColor: t.map.tree, borderRadius: t.radius.pill },
  chest: { backgroundColor: t.color.textSecondary, borderRadius: t.radius.chip },
  chestNext: { backgroundColor: t.color.accent },
  chestOpened: { backgroundColor: t.color.successSurface },
  walker: { position: 'absolute', left: 0, top: 0 },
}));
