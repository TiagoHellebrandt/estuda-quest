import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { mapText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme/makeStyles';
import { useTheme } from '@/theme/useTheme';
import { Text } from '@/ui/Text';
import { Toast } from '@/ui/Toast';
import { useReduceMotion } from '@/ui/useReduceMotion';

import { useWalker } from '../hooks/useWalker';
import { chapter } from '../logic/board';
import {
  chestStates,
  direction,
  findPath,
  pathToChest,
  type MapGrid,
  type Point,
} from '../logic/grid';
import { TRAIL_MAP, TRAIL_TILE, nearestWithin, restingPoint } from '../logic/trailMap';
import { MapBoard, type AvatarLook, type ChestView } from './MapBoard';
import { MissionsPeek, type MissionsPeekData } from './MissionsPeek';
import { CAMERA, COACH_TOP } from './trailScenery';

export type DayMapProps = {
  blocksCompleted: number;
  avatar: AvatarLook;
  onOpenChest: (blockIndex: number) => void;
  /** Cartão "Missões de hoje" do topo; sem ele (missões carregando), o cartão não aparece. */
  missions?: MissionsPeekData;
  map?: { grid: MapGrid; start: Point };
};

/** O passo do ritmo Normal do protótipo (o seletor de ritmo é só do protótipo). */
const STEP_MS = 170;
/** Até quantas casas da trilha o toque ainda leva o personagem (Trilha.dc.html). */
const TAP_REACH = 3;

/**
 * Corpo do mapa do dia (S06), como em Trilha.dc.html: o mundo em pixel art rola e acompanha o
 * personagem; tocar num baú ou na trilha faz o personagem andar até lá, e o baú de agora abre ao
 * chegar. Ocupa a tela toda: o cabeçalho fica por cima, sobre o degradê da grama.
 */
export function DayMap({
  blocksCompleted,
  avatar,
  onOpenChest,
  missions,
  map = TRAIL_MAP,
}: DayMapProps) {
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const { grid } = map;
  const page = chapter(blocksCompleted, grid.chests.length);
  const walker = useWalker(restingPoint(map, page.completedHere), STEP_MS);
  const [toast, setToast] = useState<string | null>(null);
  const [coach, setCoach] = useState(true);
  const [box, setBox] = useState<{ width: number; height: number }>({
    width: theme.size.mapWidth,
    height: CAMERA.viewport,
  });
  const scroll = useRef<ScrollView>(null);
  const scale = box.width / theme.size.mapWidth;

  const states = useMemo(
    () => chestStates(grid.chests.length, page.completedHere),
    [grid.chests.length, page.completedHere],
  );
  const current = page.firstIndex + Math.min(page.completedHere, grid.chests.length - 1);

  const goToChest = useCallback(
    (i: number) => {
      const state = states[i];
      const chest = grid.chests[i];
      if (!chest || !state) return;
      setCoach(false);
      setToast(null);
      const path = pathToChest(grid, walker.position, chest);
      if (!path) return;
      const last = path[path.length - 1] ?? walker.position;
      const number = page.firstIndex + i;
      walker.walk(path, () => {
        walker.face(direction(last, chest));
        if (state === 'next') onOpenChest(number);
        else if (state === 'opened') setToast(mapText.doneChest(number));
        else setToast(mapText.lockedChestAt(number, current));
      });
    },
    [states, grid, walker, onOpenChest, page.firstIndex, current],
  );

  const onTapTile = useCallback(
    (tile: Point) => {
      const chestIndex = grid.chests.findIndex((c) => c.x === tile.x && c.y === tile.y);
      if (chestIndex >= 0) {
        goToChest(chestIndex);
        return;
      }
      const target = nearestWithin(grid, tile, TAP_REACH);
      if (!target) {
        setToast(mapText.offTrail);
        return;
      }
      setCoach(false);
      const path = findPath(grid, walker.position, target);
      if (path) walker.walk(path);
    },
    [grid, walker, goToChest],
  );

  const chests: ChestView[] = states.map((state, i) => ({
    state,
    number: page.firstIndex + i,
    accessibilityLabel: mapText.chest(page.firstIndex + i, state),
    onPress: () => goToChest(i),
  }));

  // A câmera acompanha o personagem: ele fica a 470 de 768 do topo, sem passar das bordas.
  const worldHeight = theme.size.mapHeight * scale;
  useEffect(() => {
    const feet = (walker.position.y + 1) * TRAIL_TILE * scale;
    const y = feet - (CAMERA.heroAt / CAMERA.viewport) * box.height;
    const max = Math.max(0, worldHeight - box.height);
    scroll.current?.scrollTo({ y: Math.min(max, Math.max(0, y)), animated: !reduceMotion });
  }, [walker.position, box.height, scale, worldHeight, reduceMotion]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setBox({ width, height });
  };

  return (
    <View style={styles.fill} onLayout={onLayout}>
      <ScrollView
        ref={scroll}
        style={styles.fill}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ height: worldHeight }}
      >
        <MapBoard
          grid={grid}
          chests={chests}
          walker={walker}
          avatar={avatar}
          scale={scale}
          accessibilityLabel={mapText.board}
          startLabel={mapText.start}
          tagLabel={(chest) =>
            chest.state === 'next'
              ? mapText.tagNow
              : chest.state === 'opened'
                ? mapText.tagDone
                : mapText.tagLocked(chest.number)
          }
          onTapTile={onTapTile}
        />
      </ScrollView>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.fade}
      >
        <Svg width="100%" height="100%" accessible={false}>
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.map.grass} stopOpacity={1} />
              <Stop offset="1" stopColor={theme.map.grass} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      {missions ? (
        <View style={styles.peek}>
          <MissionsPeek {...missions} />
        </View>
      ) : null}
      {coach ? (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.coachRow, { top: (COACH_TOP / CAMERA.viewport) * box.height }]}
        >
          <Text variant="fineBold" style={styles.coach}>
            {mapText.coach}
          </Text>
        </View>
      ) : null}
      <View style={styles.toast} pointerEvents="box-none">
        <Toast
          visible={toast !== null}
          message={toast ?? ''}
          tone="inverse"
          onHide={() => setToast(null)}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  fill: { flex: 1 },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: t.size.headerHeight,
  },
  peek: {
    position: 'absolute',
    left: t.size.headerMargin,
    right: t.size.headerMargin,
    top: t.size.headerHeight + 2,
  },
  coachRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  coach: {
    backgroundColor: t.map.coach,
    color: t.map.onCoach,
    borderRadius: t.radius.alternative,
    paddingVertical: t.size.mapCoachPaddingV,
    paddingHorizontal: t.size.mapCoachPaddingH,
    overflow: 'hidden',
    boxShadow: t.shadow.mapCoach,
  },
  toast: { position: 'absolute', left: 0, right: 0, bottom: t.space[24] },
}));
