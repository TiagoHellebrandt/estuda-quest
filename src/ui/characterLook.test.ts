import { BODY, LAYERS } from './characterSprites';
import {
  characterColors,
  characterLayers,
  composeSprite,
  hairLayer,
  nextWalkFrame,
  outfitLook,
} from './characterLook';
import { tokens } from '../theme/tokens';

const look = { skinTone: 1, hairStyle: 0, hairColor: 2 };

// Junta as linhas de uma camada por cima de outras, como o protótipo empilha os SVG.
const over = (base: readonly string[], layer: readonly string[]) =>
  base.map((row, y) =>
    [...row].map((ch, x) => (layer[y]![x] === '.' ? ch : layer[y]![x])).join(''),
  );

describe('composeSprite', () => {
  it('sem camada, o quadro parado de frente é o corpo do protótipo', () => {
    expect(composeSprite('down', 0, [])).toEqual(BODY.down.idle);
  });

  it('cada direção usa o próprio corpo, e os 4 quadros do passo', () => {
    expect(composeSprite('up', 0, [])).toEqual(BODY.up.idle);
    expect(composeSprite('right', 0, [])).toEqual(BODY.side.idle);
    for (const frame of [1, 2, 3, 4] as const) {
      expect(composeSprite('down', frame, [])).toEqual(BODY.down.walk[frame - 1]);
      expect(composeSprite('right', frame, [])).toEqual(BODY.side.walk[frame - 1]);
    }
  });

  it('para a esquerda, é o perfil espelhado', () => {
    const mirrored = BODY.side.idle.map((row) => [...row].reverse().join(''));
    expect(composeSprite('left', 0, [])).toEqual(mirrored);
  });

  it('a camada fica por cima do corpo', () => {
    expect(composeSprite('down', 0, ['bone'])).toEqual(over(BODY.down.idle, LAYERS.bone.down!));
  });

  it('no quadro em que a cabeça sobe, a camada sobe junto um pixel', () => {
    const lifted = [...LAYERS.bone.down!.slice(1), '.'.repeat(16)];
    expect(composeSprite('down', 2, ['bone'])).toEqual(over(BODY.down.walk[1], lifted));
    expect(composeSprite('down', 1, ['bone'])).toEqual(over(BODY.down.walk[0], LAYERS.bone.down!));
  });

  it('camada que não existe na direção não desenha nada', () => {
    expect(composeSprite('up', 0, ['oculos'])).toEqual(BODY.up.idle);
  });
});

describe('hairLayer', () => {
  it('os 5 penteados do protótipo: curto, longo, coque, cacheado e boné', () => {
    expect([0, 1, 2, 3, 4].map(hairLayer)).toEqual([null, 'longo', 'coque', 'cacheado', 'bone']);
  });

  it('índice fora da faixa não quebra: negativo vira curto e os de 5 a 7 repetem a lista', () => {
    expect(hairLayer(-1)).toBeNull();
    expect([5, 6, 7].map(hairLayer)).toEqual([null, 'longo', 'coque']);
  });
});

describe('outfitLook', () => {
  it('cada roupa de nível vira a peça do protótipo daquele nível', () => {
    const ids = ['outfit-1', 'outfit-2', 'outfit-3', 'outfit-5', 'outfit-6', 'outfit-7'];
    expect(outfitLook(ids)).toEqual({
      layers: ['bone', 'bolsa', 'oculos', 'cachecol', 'jaleco', 'coroa'],
      sneakers: false,
    });
  });

  it('o tênis (nível 5) troca a cor do sapato', () => {
    expect(outfitLook(['outfit-4'])).toEqual({ layers: [], sneakers: true });
  });

  it('id desconhecido fica de fora', () => {
    expect(outfitLook(['chapeu-pirata'])).toEqual({ layers: [], sneakers: false });
  });
});

describe('characterLayers', () => {
  it('na ordem de empilhar do protótipo: saia, bolsa, jaleco, ..., cabelo, boné, coroa', () => {
    const layers = characterLayers(
      { ...look, hairStyle: 1, bottom: 'saia', equippedItemIds: ['outfit-7', 'outfit-2'] },
      false,
    );
    expect(layers).toEqual(['saia', 'bolsa', 'longo', 'coroa']);
  });

  it('o boné do penteado e o da roupa são a mesma camada, uma vez só', () => {
    expect(
      characterLayers({ ...look, hairStyle: 4, equippedItemIds: ['outfit-1'] }, false),
    ).toEqual(['bone']);
  });

  it('tapando os olhos, as mãos entram por último', () => {
    expect(characterLayers(look, true)).toEqual(['maos']);
  });
});

describe('nextWalkFrame', () => {
  it('o passo roda os 4 quadros e volta ao primeiro', () => {
    expect([0, 1, 2, 3, 4].map((f) => nextWalkFrame(f as 0 | 1 | 2 | 3 | 4))).toEqual([
      1, 2, 3, 4, 1,
    ]);
  });
});

describe('characterColors', () => {
  const palette = tokens.character;

  it('pele, cabelo e roupa saem do índice do avatar; a calça é marinho', () => {
    const colors = characterColors(palette, { ...look, shirtColor: 1 }, false);
    expect(colors.s).toBe(palette.skin[1]);
    expect(colors.h).toBe(palette.hair[2]);
    expect(colors.c).toBe(palette.shirt[1]);
    expect(colors.p).toBe(palette.pants);
    expect(colors.o).toBe(palette.outline);
  });

  it('o boné tem a cor da roupa duas casas adiante, como no protótipo', () => {
    expect(characterColors(palette, { ...look, shirtColor: 4 }, false).C).toBe(palette.shirt[1]);
  });

  it('a sombra da roupa é a cor da roupa a 72% sobre o preto', () => {
    // #00a3de × 0,72 = #0075a0
    expect(characterColors(palette, look, false).d.toLowerCase()).toBe('#0075a0');
  });

  it('com o tênis, o sapato fica laranja', () => {
    expect(characterColors(palette, look, true).b).toBe(palette.sneakers);
    expect(characterColors(palette, look, false).b).toBe(palette.shoes);
  });
});
