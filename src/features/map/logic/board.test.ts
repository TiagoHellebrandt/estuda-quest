import { DAY_MAP } from './dayMap';
import { chapter, tileFromTouch } from './board';
import { findPath, isWalkable, pathToChest } from './grid';

describe('tileFromTouch', () => {
  it('converte o toque em pixels na casa da grade', () => {
    expect(tileFromTouch(0, 0, 40)).toEqual({ x: 0, y: 0 });
    expect(tileFromTouch(39.9, 41, 40)).toEqual({ x: 0, y: 1 });
    expect(tileFromTouch(85, 130, 40)).toEqual({ x: 2, y: 3 });
  });

  it('casa de tamanho zero não vira divisão por zero', () => {
    expect(tileFromTouch(10, 10, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe('chapter', () => {
  it('o mapa mostra uma página de baús; os blocos feitos andam de página em página', () => {
    expect(chapter(0, 6)).toEqual({ firstIndex: 1, completedHere: 0 });
    expect(chapter(5, 6)).toEqual({ firstIndex: 1, completedHere: 5 });
    expect(chapter(6, 6)).toEqual({ firstIndex: 7, completedHere: 0 });
    expect(chapter(14, 6)).toEqual({ firstIndex: 13, completedHere: 2 });
  });
});

describe('DAY_MAP', () => {
  it('tem 6 baús e começa na trilha', () => {
    expect(DAY_MAP.grid.chests).toHaveLength(6);
    expect(isWalkable(DAY_MAP.grid, DAY_MAP.start)).toBe(true);
  });

  it('dá para chegar a todos os baús a partir da partida', () => {
    for (const chest of DAY_MAP.grid.chests) {
      expect(pathToChest(DAY_MAP.grid, DAY_MAP.start, chest)).not.toBeNull();
    }
  });

  it('os baús ficam na ordem da caminhada: cada um mais longe da partida que o anterior', () => {
    const steps = DAY_MAP.grid.chests.map(
      (chest) => pathToChest(DAY_MAP.grid, DAY_MAP.start, chest)?.length ?? -1,
    );
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1]);
  });

  it('a trilha inteira é ligada', () => {
    const { grid, start } = DAY_MAP;
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        if (isWalkable(grid, { x, y })) expect(findPath(grid, start, { x, y })).not.toBeNull();
      }
    }
  });
});
