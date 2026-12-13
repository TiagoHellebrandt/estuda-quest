import type { Block } from './schemas';

export type Chest = { number: number; opened: boolean };

/**
 * Baús do mapa (S06): um aberto por bloco concluído e o próximo, ainda fechado.
 * O contrato não informa quantos blocos existem, então não há baús trancados à frente.
 */
export const chestList = (blocksCompleted: number): Chest[] =>
  Array.from({ length: blocksCompleted + 1 }, (_, i) => ({
    number: i + 1,
    opened: i < blocksCompleted,
  }));

export const isBlockDone = (block: Pick<Block, 'index'>, blocksCompleted: number): boolean =>
  block.index <= blocksCompleted;
