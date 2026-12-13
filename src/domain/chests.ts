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

/** keep: abre o bloco salvo; useNext: o pré-carregado entra no lugar; refetch: busca no servidor. */
export type BlockToOpen = 'keep' | 'useNext' | 'refetch';

/**
 * Qual bloco abrir pelo baú: o salvo como atual pode já estar feito (o servidor contou o bloco
 * depois de salvo). Aí entra o pré-carregado, se ainda estiver por fazer, ou busca de novo.
 */
export function blockToOpen(
  current: Pick<Block, 'index'> | undefined,
  next: Pick<Block, 'index'> | undefined,
  blocksCompleted: number | undefined,
): BlockToOpen {
  if (!current || blocksCompleted === undefined || !isBlockDone(current, blocksCompleted)) {
    return 'keep';
  }
  return next && !isBlockDone(next, blocksCompleted) ? 'useNext' : 'refetch';
}
