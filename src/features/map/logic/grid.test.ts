import {
  chestStates,
  direction,
  findPath,
  nearestWalkable,
  parseMap,
  pathToChest,
  type Point,
} from './grid';

// Legenda: '=' trilha (anda), '.' grama, 'T' árvore, '~' água, 'B' baú. Só a trilha é caminho.
const ROWS = ['.....', '.===.', '.=T=.', '.===B', '.....'];

const isStep = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

describe('parseMap', () => {
  it('lê a grade linha a linha, com largura, altura e baús', () => {
    const map = parseMap(ROWS);
    expect(map.width).toBe(5);
    expect(map.height).toBe(5);
    expect(map.tiles[1 * 5 + 1]).toBe('path');
    expect(map.tiles[2 * 5 + 2]).toBe('tree');
    expect(map.chests).toEqual([{ x: 4, y: 3 }]);
  });

  it('recusa linhas de tamanhos diferentes ou símbolo desconhecido', () => {
    expect(() => parseMap(['==', '='])).toThrow();
    expect(() => parseMap(['=?'])).toThrow();
  });

  it('numera os baús na ordem de leitura, de cima para baixo e da esquerda para a direita', () => {
    const map = parseMap(['B=B', '===', 'B..']);
    expect(map.chests).toEqual([
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 2 },
    ]);
  });
});

describe('findPath', () => {
  const map = parseMap(ROWS);

  it('mesmo ponto: caminho vazio', () => {
    expect(findPath(map, { x: 1, y: 1 }, { x: 1, y: 1 })).toEqual([]);
  });

  it('anda em linha reta pela trilha, sem incluir o ponto de partida', () => {
    expect(findPath(map, { x: 1, y: 1 }, { x: 3, y: 1 })).toEqual([
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ]);
  });

  it('contorna o obstáculo só com passos nas 4 direções, pelo caminho mais curto', () => {
    const path = findPath(map, { x: 2, y: 1 }, { x: 2, y: 3 });
    expect(path).not.toBeNull();
    expect(path).toHaveLength(4);
    const full = [{ x: 2, y: 1 }, ...(path ?? [])];
    for (let i = 1; i < full.length; i++) expect(isStep(full[i - 1], full[i])).toBe(true);
    expect(full.every((p) => map.tiles[p.y * map.width + p.x] === 'path')).toBe(true);
  });

  it('destino fora da trilha ou isolado: sem caminho', () => {
    expect(findPath(map, { x: 1, y: 1 }, { x: 0, y: 0 })).toBeNull();
    const island = parseMap(['=.=']);
    expect(findPath(island, { x: 0, y: 0 }, { x: 2, y: 0 })).toBeNull();
  });

  it('é determinístico: a mesma entrada dá sempre o mesmo caminho', () => {
    const a = findPath(map, { x: 2, y: 1 }, { x: 2, y: 3 });
    const b = findPath(map, { x: 2, y: 1 }, { x: 2, y: 3 });
    expect(a).toEqual(b);
  });
});

describe('nearestWalkable', () => {
  const map = parseMap(ROWS);

  it('toque na trilha fica onde está', () => {
    expect(nearestWalkable(map, { x: 3, y: 2 })).toEqual({ x: 3, y: 2 });
  });

  it('toque na grama vai para a trilha mais perto', () => {
    expect(nearestWalkable(map, { x: 0, y: 1 })).toEqual({ x: 1, y: 1 });
    expect(nearestWalkable(map, { x: 2, y: 2 })).toEqual({ x: 2, y: 1 });
  });

  it('toque fora da grade ou grade sem trilha: nada', () => {
    expect(nearestWalkable(map, { x: 9, y: 9 })).toBeNull();
    expect(nearestWalkable(parseMap(['..']), { x: 0, y: 0 })).toBeNull();
  });
});

describe('pathToChest', () => {
  const map = parseMap(ROWS);

  it('para na trilha ao lado do baú', () => {
    const path = pathToChest(map, { x: 1, y: 1 }, { x: 4, y: 3 });
    expect(path).not.toBeNull();
    const last = path?.[path.length - 1];
    expect(last).toEqual({ x: 3, y: 3 });
  });

  it('já ao lado do baú: caminho vazio', () => {
    expect(pathToChest(map, { x: 3, y: 3 }, { x: 4, y: 3 })).toEqual([]);
  });

  it('baú sem trilha ao lado: sem caminho', () => {
    const closed = parseMap(['=.B']);
    expect(pathToChest(closed, { x: 0, y: 0 }, { x: 2, y: 0 })).toBeNull();
  });
});

describe('direction', () => {
  it('diz para onde o personagem olha em cada passo', () => {
    const o = { x: 1, y: 1 };
    expect(direction(o, { x: 1, y: 0 })).toBe('up');
    expect(direction(o, { x: 1, y: 2 })).toBe('down');
    expect(direction(o, { x: 0, y: 1 })).toBe('left');
    expect(direction(o, { x: 2, y: 1 })).toBe('right');
  });
});

describe('chestStates', () => {
  it('blocos feitos abrem os baús, o seguinte fica liberado e o resto trancado', () => {
    expect(chestStates(5, 2)).toEqual(['opened', 'opened', 'next', 'locked', 'locked']);
  });

  it('nenhum feito: só o primeiro liberado', () => {
    expect(chestStates(3, 0)).toEqual(['next', 'locked', 'locked']);
  });

  it('todos feitos, ou mais: todos abertos', () => {
    expect(chestStates(3, 3)).toEqual(['opened', 'opened', 'opened']);
    expect(chestStates(3, 7)).toEqual(['opened', 'opened', 'opened']);
  });

  it('valor negativo conta como zero', () => {
    expect(chestStates(2, -1)).toEqual(['next', 'locked']);
  });
});
