import { findPath, isWalkable, pathToChest } from './grid';
import { TRAIL_MAP, nearestWithin, restingPoint } from './trailMap';

// A trilha de docs/prototype/source/Trilha.dc.html: 13 × 41 casas de 30, do INÍCIO embaixo
// até o baú 5 em cima.

describe('TRAIL_MAP', () => {
  it('tem o tamanho do mundo do protótipo e 5 baús', () => {
    expect(TRAIL_MAP.grid.width).toBe(13);
    expect(TRAIL_MAP.grid.height).toBe(41);
    expect(TRAIL_MAP.grid.chests).toEqual([
      { x: 1, y: 31 },
      { x: 11, y: 25 },
      { x: 3, y: 18 },
      { x: 10, y: 11 },
      { x: 5, y: 2 },
    ]);
  });

  it('começa no INÍCIO, embaixo, na trilha', () => {
    expect(TRAIL_MAP.start).toEqual({ x: 6, y: 39 });
    expect(isWalkable(TRAIL_MAP.grid, TRAIL_MAP.start)).toBe(true);
  });

  it('os baús ficam na ordem da caminhada, de baixo para cima', () => {
    const steps = TRAIL_MAP.grid.chests.map(
      (chest) => pathToChest(TRAIL_MAP.grid, TRAIL_MAP.start, chest)?.length ?? -1,
    );
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1]);
  });

  it('a trilha inteira é ligada', () => {
    const { grid, start } = TRAIL_MAP;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        if (isWalkable(grid, { x, y })) expect(findPath(grid, start, { x, y })).not.toBeNull();
      }
    }
  });
});

describe('restingPoint', () => {
  it('sem baú feito na página, o personagem espera no INÍCIO', () => {
    expect(restingPoint(TRAIL_MAP, 0)).toEqual(TRAIL_MAP.start);
  });

  it('com baús feitos, espera na trilha ao lado do último feito', () => {
    expect(restingPoint(TRAIL_MAP, 1)).toEqual({ x: 2, y: 31 });
    expect(restingPoint(TRAIL_MAP, 2)).toEqual({ x: 10, y: 25 });
  });
});

describe('nearestWithin', () => {
  it('toque na trilha ou até 3 casas dela vai para a casa da trilha mais perto', () => {
    expect(nearestWithin(TRAIL_MAP.grid, { x: 6, y: 38 }, 3)).toEqual({ x: 6, y: 38 });
    expect(nearestWithin(TRAIL_MAP.grid, { x: 8, y: 37 }, 3)).toEqual({ x: 6, y: 37 });
  });

  it('mais longe que isso, nada', () => {
    expect(nearestWithin(TRAIL_MAP.grid, { x: 12, y: 2 }, 3)).toBeNull();
  });
});
