import { pathToChest, type MapGrid, type Point, type Tile } from './grid';

// A trilha do mapa do dia, copiada de docs/prototype/source/Trilha.dc.html (this.cells e this.CH):
// um mundo de 13 × 41 casas de 30, com a partida no INÍCIO, embaixo, e 5 baús ao lado da trilha.
// Os baús ficam na ordem da caminhada (de baixo para cima), que é a ordem dos blocos do dia.

export const TRAIL_TILE = 30;
const WIDTH = 13;
const HEIGHT = 41;

// Os cantos da trilha, na ordem da caminhada; entre dois cantos, a trilha é reta.
const CORNERS: readonly Point[] = [
  { x: 6, y: 39 },
  { x: 6, y: 34 },
  { x: 2, y: 34 },
  { x: 2, y: 28 },
  { x: 10, y: 28 },
  { x: 10, y: 22 },
  { x: 4, y: 22 },
  { x: 4, y: 15 },
  { x: 9, y: 15 },
  { x: 9, y: 8 },
  { x: 5, y: 8 },
  { x: 5, y: 3 },
];

const CHESTS: readonly Point[] = [
  { x: 1, y: 31 },
  { x: 11, y: 25 },
  { x: 3, y: 18 },
  { x: 10, y: 11 },
  { x: 5, y: 2 },
];

/** As casas da trilha, uma a uma, na ordem da caminhada. */
export function trailCells(corners: readonly Point[] = CORNERS): Point[] {
  const cells: Point[] = corners.length > 0 ? [corners[0]!] : [];
  for (let i = 1; i < corners.length; i++) {
    const from = corners[i - 1]!;
    const to = corners[i]!;
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);
    let x = from.x;
    let y = from.y;
    while (x !== to.x || y !== to.y) {
      x += dx;
      y += dy;
      cells.push({ x, y });
    }
  }
  return cells;
}

/** Os trechos retos da trilha (de um canto ao seguinte), para desenhar. */
export const TRAIL_SEGMENTS: readonly (readonly [Point, Point])[] = CORNERS.slice(1).map(
  (to, i) => [CORNERS[i]!, to] as const,
);

function buildGrid(): MapGrid {
  const tiles: Tile[] = Array.from({ length: WIDTH * HEIGHT }, () => 'grass');
  for (const cell of trailCells()) tiles[cell.y * WIDTH + cell.x] = 'path';
  for (const chest of CHESTS) tiles[chest.y * WIDTH + chest.x] = 'chest';
  return { width: WIDTH, height: HEIGHT, tiles, chests: CHESTS };
}

export const TRAIL_MAP: { grid: MapGrid; start: Point } = {
  grid: buildGrid(),
  start: CORNERS[0]!,
};

/** Onde o personagem espera: na trilha ao lado do último baú feito da página, ou no INÍCIO. */
export function restingPoint(map: { grid: MapGrid; start: Point }, completedHere: number): Point {
  const chest = map.grid.chests[Math.min(completedHere, map.grid.chests.length) - 1];
  if (!chest) return map.start;
  const path = pathToChest(map.grid, map.start, chest);
  return path?.[path.length - 1] ?? map.start;
}

/** A casa da trilha mais perto do toque, se estiver a até `max` casas (em passos de grade). */
export function nearestWithin(map: MapGrid, p: Point, max: number): Point | null {
  let best: Point | null = null;
  let bestDistance = Infinity;
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      if (map.tiles[y * map.width + x] !== 'path') continue;
      const distance = Math.abs(x - p.x) + Math.abs(y - p.y);
      if (distance < bestDistance) {
        best = { x, y };
        bestDistance = distance;
      }
    }
  }
  return bestDistance <= max ? best : null;
}
