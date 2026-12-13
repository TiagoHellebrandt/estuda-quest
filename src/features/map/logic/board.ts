import type { Point } from './grid';

// Toque em pixels (locationX e locationY do evento) vira a casa da grade.
export function tileFromTouch(locationX: number, locationY: number, tileSize: number): Point {
  if (tileSize <= 0) return { x: 0, y: 0 };
  return { x: Math.floor(locationX / tileSize), y: Math.floor(locationY / tileSize) };
}

// O mapa mostra uma página de baús. Com 6 por página, 14 blocos feitos dão a página que
// começa no baú 13, com 2 abertos nela. O número do baú é o Block.index do contrato.
export function chapter(
  blocksCompleted: number,
  chestsPerMap: number,
): { firstIndex: number; completedHere: number } {
  const done = Math.max(0, blocksCompleted);
  const page = Math.floor(done / chestsPerMap);
  return { firstIndex: page * chestsPerMap + 1, completedHere: done - page * chestsPerMap };
}
