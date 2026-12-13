// Regras puras do mapa visto de cima: grade, caminho em 4 direções e estado dos baús.
// Sem React: a tela só desenha o que sai daqui.

export type Tile = 'grass' | 'path' | 'tree' | 'water' | 'chest';
export type Point = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export type ChestState = 'opened' | 'next' | 'locked';

export type MapGrid = {
  width: number;
  height: number;
  tiles: readonly Tile[];
  chests: readonly Point[];
};

const LEGEND: Record<string, Tile> = {
  '=': 'path',
  '.': 'grass',
  T: 'tree',
  '~': 'water',
  B: 'chest',
};

// Ordem fixa dos vizinhos: deixa o caminho determinístico quando há empate.
const NEIGHBORS: readonly Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

export function parseMap(rows: readonly string[]): MapGrid {
  const width = rows[0]?.length ?? 0;
  const tiles: Tile[] = [];
  const chests: Point[] = [];
  rows.forEach((row, y) => {
    if (row.length !== width)
      throw new Error(`linha ${y} com largura ${row.length}, esperado ${width}`);
    [...row].forEach((symbol, x) => {
      const tile = LEGEND[symbol];
      if (!tile) throw new Error(`símbolo desconhecido "${symbol}" em ${x},${y}`);
      if (tile === 'chest') chests.push({ x, y });
      tiles.push(tile);
    });
  });
  return { width, height: rows.length, tiles, chests };
}

const inside = (map: MapGrid, p: Point) =>
  p.x >= 0 && p.y >= 0 && p.x < map.width && p.y < map.height;

const tileAt = (map: MapGrid, p: Point): Tile | null =>
  inside(map, p) ? (map.tiles[p.y * map.width + p.x] ?? null) : null;

export const isWalkable = (map: MapGrid, p: Point) => tileAt(map, p) === 'path';

const key = (p: Point) => p.y * 100_000 + p.x;

// Busca em largura: o primeiro caminho encontrado é o mais curto. Devolve os passos sem a
// partida, ou null se não há caminho.
export function findPath(map: MapGrid, from: Point, to: Point): Point[] | null {
  if (!isWalkable(map, to) || !isWalkable(map, from)) return null;
  if (from.x === to.x && from.y === to.y) return [];
  const cameFrom = new Map<number, Point>();
  const seen = new Set<number>([key(from)]);
  const queue: Point[] = [from];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const d of NEIGHBORS) {
      const next = { x: current.x + d.x, y: current.y + d.y };
      if (seen.has(key(next)) || !isWalkable(map, next)) continue;
      seen.add(key(next));
      cameFrom.set(key(next), current);
      if (next.x === to.x && next.y === to.y) return rebuild(cameFrom, from, next);
      queue.push(next);
    }
  }
  return null;
}

function rebuild(cameFrom: Map<number, Point>, from: Point, to: Point): Point[] {
  const path: Point[] = [];
  let step: Point | undefined = to;
  while (step && !(step.x === from.x && step.y === from.y)) {
    path.unshift(step);
    step = cameFrom.get(key(step));
  }
  return path;
}

// Toque fora da trilha leva à trilha mais perto (distância em passos de grade; empate pela
// ordem de leitura).
export function nearestWalkable(map: MapGrid, p: Point): Point | null {
  if (!inside(map, p)) return null;
  let best: Point | null = null;
  let bestDistance = Infinity;
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const candidate = { x, y };
      if (!isWalkable(map, candidate)) continue;
      const distance = Math.abs(x - p.x) + Math.abs(y - p.y);
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
  }
  return best;
}

// O personagem para na trilha ao lado do baú, pelo caminho mais curto entre os lados livres.
export function pathToChest(map: MapGrid, from: Point, chest: Point): Point[] | null {
  let best: Point[] | null = null;
  for (const d of NEIGHBORS) {
    const side = { x: chest.x + d.x, y: chest.y + d.y };
    const path = findPath(map, from, side);
    if (path && (best === null || path.length < best.length)) best = path;
  }
  return best;
}

export function direction(from: Point, to: Point): Direction {
  if (to.y < from.y) return 'up';
  if (to.y > from.y) return 'down';
  return to.x < from.x ? 'left' : 'right';
}

// Baús na ordem dos blocos do dia: os feitos abertos, o seguinte liberado, o resto trancado.
export function chestStates(total: number, blocksCompleted: number): ChestState[] {
  const done = Math.max(0, blocksCompleted);
  return Array.from({ length: total }, (_, i) =>
    i < done ? 'opened' : i === done ? 'next' : 'locked',
  );
}
