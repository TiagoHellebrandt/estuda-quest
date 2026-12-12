import { parseMap, type MapGrid, type Point } from './grid';

// Mapa do dia: trilha em zigue-zague de cima para baixo, com 6 baús na ordem da caminhada.
// Legenda: '=' trilha, '.' grama, 'T' árvore, '~' água, 'B' baú.
const ROWS = [
  'T..~~~..T',
  '.=======.',
  '.B.T...=.',
  'T..T...=B',
  '.=======.',
  '.=..~~.T.',
  'B=..~~..T',
  '.=======.',
  'T......=.',
  '..T.T..=B',
  '.=======.',
  '.=..T..B.',
  'TB.~~~..T',
] as const;

export const DAY_MAP: { grid: MapGrid; start: Point } = {
  grid: parseMap(ROWS),
  start: { x: 1, y: 1 },
};
