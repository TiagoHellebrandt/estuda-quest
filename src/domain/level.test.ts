import {
  itemForLevel,
  itemsBetween,
  levelFromXp,
  levelProgress,
  OUTFITS,
  unlockedItems,
  xpToNext,
} from './level';

describe('xpToNext', () => {
  it('do nível N para o N + 1 são (N + 1) × 100 XP', () => {
    expect(xpToNext(1)).toBe(200);
    expect(xpToNext(2)).toBe(300);
    expect(xpToNext(7)).toBe(800);
  });
});

describe('levelFromXp', () => {
  it('começa no nível 1', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(199)).toBe(1);
  });

  it('sobe ao completar o XP de cada nível', () => {
    expect(levelFromXp(200)).toBe(2);
    expect(levelFromXp(499)).toBe(2);
    expect(levelFromXp(500)).toBe(3);
  });
});

describe('roupas', () => {
  it('são 7 roupas, uma em cada nível de 2 a 8', () => {
    expect(OUTFITS).toHaveLength(7);
    expect(OUTFITS.map((o) => o.level)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(OUTFITS.map((o) => o.id)).size).toBe(7);
  });

  it('o nível 1 não tem roupa liberada', () => {
    expect(unlockedItems(1, OUTFITS)).toEqual([]);
  });

  it('cada nível libera as roupas até ele', () => {
    expect(unlockedItems(2, OUTFITS)).toEqual([OUTFITS[0].id]);
    expect(unlockedItems(8, OUTFITS)).toHaveLength(7);
  });

  it('depois do nível 8, o nível sobe sem roupa nova', () => {
    expect(unlockedItems(12, OUTFITS)).toHaveLength(7);
    expect(itemForLevel(8, OUTFITS)).toBe(OUTFITS[6].id);
    expect(itemForLevel(9, OUTFITS)).toBeNull();
  });
});

describe('levelProgress', () => {
  it('diz o XP já feito no nível e quanto o nível pede', () => {
    expect(levelProgress(0)).toEqual({ level: 1, current: 0, needed: 200 });
    expect(levelProgress(350)).toEqual({ level: 2, current: 150, needed: 300 });
    expect(levelProgress(500)).toEqual({ level: 3, current: 0, needed: 400 });
  });
});

describe('itemsBetween', () => {
  it('lista as roupas liberadas depois do nível visto, até o novo', () => {
    expect(itemsBetween(1, 2, OUTFITS)).toEqual([OUTFITS[0].id]);
    expect(itemsBetween(1, 4, OUTFITS)).toEqual([OUTFITS[0].id, OUTFITS[1].id, OUTFITS[2].id]);
  });

  it('depois do nível 8 não há roupa nova', () => {
    expect(itemsBetween(8, 10, OUTFITS)).toEqual([]);
    expect(itemsBetween(7, 10, OUTFITS)).toEqual([OUTFITS[6].id]);
  });
});
