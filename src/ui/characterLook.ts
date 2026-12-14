import { OUTFITS } from '../domain/level';
import { mixHex } from '../theme/color';
import type { tokens } from '../theme/tokens';
import {
  BODY,
  CHARACTER_LAYERS,
  LAYERS,
  SAD_FACE,
  WALK_LIFT,
  type CharacterLayer,
  type SpriteDirection,
  type SpriteRows,
} from './characterSprites';

export type Facing = 'down' | 'up' | 'left' | 'right';
/** 0 é o quadro parado; de 1 a 4, os quadros do passo. */
export type WalkFrame = 0 | 1 | 2 | 3 | 4;

/** Os dados do avatar de hoje, mais a cor da roupa e a parte de baixo do protótipo. */
export type CharacterLook = {
  skinTone: number;
  hairStyle: number;
  hairColor: number;
  shirtColor?: number;
  bottom?: 'calca' | 'saia';
  equippedItemIds?: readonly string[];
};

export type CharacterPalette = typeof tokens.character;

/** 0,56 s por ciclo de 4 quadros, como no protótipo. */
export const WALK_FRAME_MS = 140;

const EMPTY_ROW = '.'.repeat(16);

// Penteados do protótipo, na ordem do seletor de Avatar.dc.html. O curto é o do próprio corpo.
const HAIR_LAYERS: readonly (CharacterLayer | null)[] = [
  null,
  'longo',
  'coque',
  'cacheado',
  'bone',
];

// A roupa de cada nível, como no guarda-roupa de Perfil.dc.html (nível 2 a 8). O tênis não é
// camada: troca a cor do sapato.
const LOOK_BY_LEVEL: Readonly<Record<number, CharacterLayer | 'tenis'>> = {
  2: 'bone',
  3: 'bolsa',
  4: 'oculos',
  5: 'tenis',
  6: 'cachecol',
  7: 'jaleco',
  8: 'coroa',
};

const clampIndex = (value: number, length: number) =>
  Math.min(length - 1, Math.max(0, Math.round(value)));

/** O penteado do schema (0 a 7) no penteado do protótipo; de 5 em diante, a lista repete. */
export function hairLayer(hairStyle: number): CharacterLayer | null {
  const index = Math.max(0, Math.round(hairStyle)) % HAIR_LAYERS.length;
  return HAIR_LAYERS[index] ?? null;
}

/** As roupas de nível vestidas: as camadas e se o sapato vira o tênis laranja. */
export function outfitLook(equippedItemIds: readonly string[]): {
  layers: CharacterLayer[];
  sneakers: boolean;
} {
  const looks = equippedItemIds.flatMap((id) => {
    const item = OUTFITS.find((outfit) => outfit.id === id);
    const look = item ? LOOK_BY_LEVEL[item.level] : undefined;
    return look ? [look] : [];
  });
  return {
    layers: looks.filter((look): look is CharacterLayer => look !== 'tenis'),
    sneakers: looks.includes('tenis'),
  };
}

/** Todas as camadas do personagem, na ordem em que o protótipo empilha os SVG. */
export function characterLayers(look: CharacterLook, coverEyes: boolean): CharacterLayer[] {
  const wanted = new Set<CharacterLayer>(outfitLook(look.equippedItemIds ?? []).layers);
  const hair = hairLayer(look.hairStyle);
  if (hair) wanted.add(hair);
  if (look.bottom === 'saia') wanted.add('saia');
  if (coverEyes) wanted.add('maos');
  return CHARACTER_LAYERS.filter((layer) => wanted.has(layer));
}

const directionOf = (facing: Facing): SpriteDirection =>
  facing === 'left' || facing === 'right' ? 'side' : facing;

const lift = (rows: SpriteRows, by: number): SpriteRows =>
  by === 0 ? rows : [...rows.slice(by), ...Array<string>(by).fill(EMPTY_ROW)];

/** As 22 linhas do quadro pedido, com as camadas por cima; para a esquerda, o perfil espelhado. */
export function composeSprite(
  facing: Facing,
  frame: WalkFrame,
  layers: readonly CharacterLayer[],
): string[] {
  const direction = directionOf(facing);
  const body = frame === 0 ? BODY[direction].idle : BODY[direction].walk[frame - 1]!;
  const by = frame === 0 ? 0 : WALK_LIFT[frame - 1]!;
  const rows = body.map((row) => [...row]);
  for (const layer of layers) {
    const art = LAYERS[layer][direction];
    if (!art) continue;
    lift(art, by).forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch !== '.') rows[y]![x] = ch;
      });
    });
  }
  const out = rows.map((row) => (facing === 'left' ? row.reverse() : row).join(''));
  return out;
}

export function nextWalkFrame(frame: WalkFrame): WalkFrame {
  return frame >= 4 ? 1 : ((frame + 1) as WalkFrame);
}

/** A cor de cada letra do sprite para este avatar. */
export function characterColors(
  palette: CharacterPalette,
  look: CharacterLook,
  sneakers: boolean,
): Record<string, string> {
  const shirtIndex = clampIndex(look.shirtColor ?? 0, palette.shirt.length);
  const shirt = palette.shirt[shirtIndex]!;
  return {
    o: palette.outline,
    e: palette.eye,
    n: palette.eye,
    w: palette.white,
    k: palette.blush,
    m: palette.mouth,
    s: palette.skin[clampIndex(look.skinTone, palette.skin.length)]!,
    h: palette.hair[clampIndex(look.hairColor, palette.hair.length)]!,
    c: shirt,
    d: mixHex(shirt, palette.black, 0.72),
    C: palette.shirt[(shirtIndex + 2) % palette.shirt.length]!,
    p: palette.pants,
    q: palette.pantsShade,
    b: sneakers ? palette.sneakers : palette.shoes,
    j: palette.sole,
    L: palette.leather,
    y: palette.buckle,
    W: palette.coat,
    t: palette.lens,
    F: palette.scarf,
  };
}

// Só o rosto muda: cabelo, óculos e roupa por cima ficam como estão.
const FACE_CHARS = new Set(['s', 'w', 'e', 'k', 'm']);

/** O sprite de frente com o rosto triste do Streak perdido por cima do rosto. */
export function withSadFace(rows: readonly string[]): string[] {
  return rows.map((row, y) => {
    const face = SAD_FACE.rows[y - SAD_FACE.fromRow];
    if (!face) return row;
    return [...row]
      .map((char, x) => (face[x] !== '.' && FACE_CHARS.has(char) ? face[x]! : char))
      .join('');
  });
}
