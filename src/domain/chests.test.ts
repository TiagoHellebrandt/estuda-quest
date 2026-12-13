import { blockToOpen, chestList, isBlockDone } from './chests';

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

describe('blockToOpen', () => {
  it('sem bloco salvo, ou com o salvo ainda por fazer, fica o salvo', () => {
    expect(blockToOpen(undefined, undefined, 1)).toBe('keep');
    expect(blockToOpen({ index: 2 }, { index: 3 }, 1)).toBe('keep');
  });

  it('sem o progresso do servidor, não troca nada', () => {
    expect(blockToOpen({ index: 1 }, { index: 2 }, undefined)).toBe('keep');
  });

  it('salvo já feito e o próximo pré-carregado por fazer: entra o próximo', () => {
    expect(blockToOpen({ index: 1 }, { index: 2 }, 1)).toBe('useNext');
  });

  it('salvo já feito sem próximo pré-carregado, ou com ele também feito: busca de novo', () => {
    expect(blockToOpen({ index: 1 }, undefined, 1)).toBe('refetch');
    expect(blockToOpen({ index: 1 }, { index: 2 }, 2)).toBe('refetch');
  });
});
