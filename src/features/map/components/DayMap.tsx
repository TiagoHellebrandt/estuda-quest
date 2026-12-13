import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { mapText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Button } from '../../../ui/Button';
import { Text } from '../../../ui/Text';
import { Toast } from '../../../ui/Toast';
import { MapBoard, type AvatarLook } from './MapBoard';
import { useWalker } from '../hooks/useWalker';
import { chapter } from '../logic/board';
import { DAY_MAP } from '../logic/dayMap';
import {
  chestStates,
  findPath,
  nearestWalkable,
  pathToChest,
  type MapGrid,
  type Point,
} from '../logic/grid';

export type DayMapProps = {
  blocksCompleted: number;
  avatar: AvatarLook;
  onOpenChest: (blockIndex: number) => void;
  map?: { grid: MapGrid; start: Point };
};

// Corpo do mapa do dia (S06, versão P1): toque para andar, baús na ordem dos blocos.
// Sem Screen nem título, para o app encaixar na tela do mapa com o progresso do servidor.
export function DayMap({ blocksCompleted, avatar, onOpenChest, map = DAY_MAP }: DayMapProps) {
  const styles = useStyles();
  const walker = useWalker(map.start);
  const [toast, setToast] = useState(false);
  const { grid } = map;
  const page = chapter(blocksCompleted, grid.chests.length);
  const states = useMemo(
    () => chestStates(grid.chests.length, page.completedHere),
    [grid.chests.length, page.completedHere],
  );

  const goToChest = useCallback(
    (i: number) => {
      const state = states[i];
      const chest = grid.chests[i];
      if (!chest || !state) return;
      if (state === 'locked') {
        setToast(true);
        return;
      }
      const path = pathToChest(grid, walker.position, chest);
      if (!path) return;
      walker.walk(path, state === 'next' ? () => onOpenChest(page.firstIndex + i) : undefined);
    },
    [states, grid, walker, onOpenChest, page.firstIndex],
  );

  const onTapTile = useCallback(
    (tile: Point) => {
      const chestIndex = grid.chests.findIndex((c) => c.x === tile.x && c.y === tile.y);
      if (chestIndex >= 0) {
        goToChest(chestIndex);
        return;
      }
      const target = nearestWalkable(grid, tile);
      const path = target ? findPath(grid, walker.position, target) : null;
      if (path) walker.walk(path);
    },
    [grid, walker, goToChest],
  );

  return (
    <View style={styles.body}>
      <MapBoard
        grid={grid}
        states={states}
        walker={walker}
        avatar={avatar}
        avatarLabel={mapText.you}
        onTapTile={onTapTile}
      />
      <Text variant="subtitle">{mapText.chestsTitle}</Text>
      <View style={styles.list}>
        {states.map((state, i) => {
          const label = mapText.chest(page.firstIndex + i, state);
          return (
            <Button
              key={i}
              variant={state === 'next' ? 'primary' : 'secondary'}
              icon={state === 'opened' ? 'checkmark' : state === 'next' ? 'star' : 'lock-closed'}
              label={label}
              accessibilityLabel={label}
              disabled={state !== 'next'}
              onPress={() => goToChest(i)}
            />
          );
        })}
      </View>
      <Toast visible={toast} message={mapText.lockedChest} onHide={() => setToast(false)} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  body: { gap: t.size.cardGap },
  list: { gap: t.space[8] },
}));
