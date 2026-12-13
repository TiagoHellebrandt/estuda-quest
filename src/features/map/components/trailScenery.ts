// O pixel art e o cenário do mapa do dia, copiados de docs/prototype/source/Trilha.dc.html.
// Posições em pixels do mundo do protótipo (390 × 1230); a tela escala para a largura do aparelho.
// Cada letra de sprite é uma cor do theme (map.*), como as classes k-* do protótipo.

export type SpriteColor =
  | 'outline'
  | 'tree'
  | 'treeLight'
  | 'trunk'
  | 'wood'
  | 'gold'
  | 'lockedOutline'
  | 'lockedTrim'
  | 'lockedWood'
  | 'lockedGold';

export type Sprite = { rows: readonly string[]; colors: Readonly<Record<string, SpriteColor>> };

const TREE_ROWS = [
  '...oooo...',
  '.ooHHHHoo.',
  'oHHHHGHHHo',
  'oHGHHHHHHo',
  'oHHHHHGHHo',
  '.oHHGHHHo.',
  '..ooTToo..',
  '....TT....',
  '....TT....',
  '...oTTo...',
] as const;

// Baú fechado (o de agora e os trancados) e aberto (os feitos), 18 × 14.
const CHEST_CLOSED = [
  '..oooooooooooooo..',
  '.oLLLLLLLLLLLLLLo.',
  'oLLLLLLLLLLLLLLLLo',
  'oLTLLLLLLLLLLLLTLo',
  'oyyyyyyyyyyyyyyyyo',
  'oTTTTTTTyyTTTTTTTo',
  'ooooooooyyoooooooo',
  'oLLLLLLoyyoLLLLLLo',
  'oLLLLLLLooLLLLLLLo',
  'oLTLLLLLLLLLLLLTLo',
  'oyyyyyyyyyyyyyyyyo',
  'oTTTTTTTTTTTTTTTTo',
  'oTTTTTTTTTTTTTTTTo',
  'oooooooooooooooooo',
] as const;

const CHEST_OPEN = [
  '..oooooooooooooo..',
  '.oTTTTTTTTTTTTTTo.',
  'oyyyyyyyyyyyyyyyyo',
  'oLLLLLLLLLLLLLLLLo',
  'onnnnnnnnnnnnnnnno',
  'onnnnnnnnnnnnnnnno',
  'oooooooooooooooooo',
  'oLLLLLLLLLLLLLLLLo',
  'oLLLLLLLLLLLLLLLLo',
  'oLTLLLLLLLLLLLLTLo',
  'oyyyyyyyyyyyyyyyyo',
  'oTTTTTTTTTTTTTTTTo',
  'oTTTTTTTTTTTTTTTTo',
  'oooooooooooooooooo',
] as const;

const LOCK_ROWS = [
  '..ooo..',
  '.o...o.',
  '.o...o.',
  'ooooooo',
  'oyyyyyo',
  'oyyoyyo',
  'oyyyyyo',
  'ooooooo',
] as const;

const CHEST_COLORS = { o: 'outline', n: 'outline', L: 'wood', T: 'trunk', y: 'gold' } as const;
// O trancado do protótipo é o mesmo baú com filtro cinza (grayscale, brightness e contrast).
const LOCKED_COLORS = {
  o: 'lockedOutline',
  L: 'lockedWood',
  T: 'lockedTrim',
  y: 'lockedGold',
} as const;

export const SPRITES = {
  tree: { rows: TREE_ROWS, colors: { o: 'outline', H: 'treeLight', G: 'tree', T: 'trunk' } },
  chestNow: { rows: CHEST_CLOSED, colors: CHEST_COLORS },
  chestDone: { rows: CHEST_OPEN, colors: CHEST_COLORS },
  chestLocked: { rows: CHEST_CLOSED, colors: LOCKED_COLORS },
  lock: { rows: LOCK_ROWS, colors: { o: 'outline', y: 'gold' } },
} as const satisfies Record<string, Sprite>;

/** Tamanho em pixels do mundo de cada sprite (o pixel do sprite vale 3 na árvore, 2 nos baús). */
export const SPRITE_SIZE = {
  tree: { width: 30, height: 30 },
  chest: { width: 36, height: 28 },
  lock: { width: 14, height: 16, left: 11, top: 8 },
  hero: { width: 32, height: 44 },
} as const;

export const TREES: readonly { left: number; top: number }[] = [
  { left: 0, top: 1140 },
  { left: 360, top: 1110 },
  { left: 240, top: 1080 },
  { left: 0, top: 720 },
  { left: 360, top: 570 },
  { left: 30, top: 360 },
  { left: 210, top: 150 },
  { left: 360, top: 120 },
  { left: 0, top: 180 },
  { left: 360, top: 930 },
  { left: 210, top: 930 },
  { left: 180, top: 750 },
  { left: 210, top: 570 },
  { left: 330, top: 270 },
  { left: 30, top: 1200 },
  { left: 360, top: 390 },
];

export const LAKES: readonly { left: number; top: number; width: number; height: number }[] = [
  { left: 210, top: 990, width: 120, height: 84 },
  { left: 30, top: 270, width: 90, height: 60 },
];

export type FlowerColor = 'flowerPink' | 'flowerYellow' | 'flowerWhite';

/** Dois quadradinhos de 8: um no ponto e outro 12 à direita e 6 abaixo. */
export const FLOWERS: readonly { left: number; top: number; color: FlowerColor }[] = [
  { left: 250, top: 1150, color: 'flowerPink' },
  { left: 100, top: 790, color: 'flowerYellow' },
  { left: 340, top: 520, color: 'flowerWhite' },
  { left: 70, top: 610, color: 'flowerPink' },
  { left: 250, top: 400, color: 'flowerYellow' },
  { left: 100, top: 190, color: 'flowerWhite' },
  { left: 340, top: 1060, color: 'flowerYellow' },
];

export const START_LABEL = { left: 166, top: 1196 } as const;

/** Onde o aviso do baú que brilha fica na tela de 844 do protótipo (abaixo dos 64 do cabeçalho). */
export const COACH_TOP = 600;
/** A câmera deixa o personagem a 470 do topo, numa janela de 768 (844 menos as abas). */
export const CAMERA = { heroAt: 470, viewport: 768 } as const;
