import { chestList, isBlockDone } from './chests';

describe('chestList', () => {
  it('sem bloco feito, mostra só o primeiro baú, fechado', () => {
    expect(chestList(0)).toEqual([{ number: 1, opened: false }]);
  });

  it('abre um baú por bloco concluído e deixa o próximo fechado', () => {
    expect(chestList(2)).toEqual([
      { number: 1, opened: true },
      { number: 2, opened: true },
      { number: 3, opened: false },
    ]);
  });
});

describe('isBlockDone', () => {
  it('o bloco está feito quando o número dele já entrou em blocksCompleted', () => {
    expect(isBlockDone({ index: 1 }, 1)).toBe(true);
    expect(isBlockDone({ index: 2 }, 1)).toBe(false);
  });
});
