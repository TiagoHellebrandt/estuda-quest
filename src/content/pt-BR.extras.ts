// Textos dos extras feitos no Mac (F09 e F11). Fica separado do pt-BR.ts da VPS para não
// colidir; na junção, o pt-BR.ts pode reexportar estes objetos.

type ChestState = 'opened' | 'next' | 'locked';

const CHEST_STATE: Record<ChestState, string> = {
  opened: 'aberto',
  next: 'liberado',
  locked: 'trancado',
};

export const mapText = {
  title: 'Mapa do dia',
  chestsTitle: 'Baús',
  chest: (index: number, state: ChestState) => `Baú ${index}, ${CHEST_STATE[state]}`,
  you: 'Seu personagem',
  lockedChest: 'Este baú abre depois do anterior.',
  opening: (index: number) => `Abrindo o baú ${index}`,
};
