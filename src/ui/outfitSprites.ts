// Arte das 7 roupas do guarda-roupa, copiada de docs/prototype/source/PerfilNovo.dc.html: cada
// roupa é um recorte do personagem. `body` é a silhueta do corpo por trás ('x'); `item` é a roupa,
// com as letras da paleta do personagem (characterColors). '.' é transparente.

export type OutfitSprite = { readonly body: readonly string[]; readonly item: readonly string[] };

/** Pelo nível que libera a roupa (2 a 8). */
export const OUTFIT_SPRITES: Readonly<Record<number, OutfitSprite>> = {
  2: {
    body: [
      '....xxxxxxxx....',
      '...xxxxxxxxxx...',
      '..xxxxxxxxxxxx..',
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
    ],
    item: [
      '................',
      '...oCCCCCCCCo...',
      '..oCCCCCCCCCCo..',
      '.oCCCCCCCCCCCCo.',
      '.ooooooooooooooo',
      '................',
    ],
  },
  3: {
    body: [
      'xxxxxxxxxx.',
      'xxxxxxxxx..',
      'xxxxxxxxxx.',
      'xxxxxxxxxx.',
      'xxxxxxxxxx.',
      'xxxxxxxxx..',
      'xxxxxxxxx..',
      'xxxxxxxxx..',
    ],
    item: [
      '...........',
      '.L.........',
      '...L.......',
      '.....L.....',
      '.......LLL.',
      '.......LyL.',
      '.......LLL.',
      '...........',
    ],
  },
  4: {
    body: [
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
      '.xxxxxxxxxxxxxx.',
      '..xxxxxxxxxxxx..',
    ],
    item: [
      '................',
      '...oooo..oooo...',
      '.ooottoooottooo.',
      '...otWo..otWo...',
      '...ooo....ooo...',
      '................',
    ],
  },
  5: {
    body: [
      '.xxxxxxxxxx.',
      '.xxxxxxxxxx.',
      '.xxxxxxxxxx.',
    ],
    item: [
      '............',
      '.oFWFooFWFo.',
      '.oWWWooWWWo.',
    ],
  },
  6: {
    body: [
      'xxxxxxxxxxxx',
      '.xxxxxxxxxx.',
      'xxxxxxxxxxxx',
      'xxxxxxxxxxxx',
      'xxxxxxxxxxxx',
      '.xxxxxxxxxx.',
      '.xxxxxxxxxx.',
    ],
    item: [
      '............',
      '.oXyXyXyXyo.',
      '........oXo.',
      '........oyo.',
      '........oXo.',
      '........ooo.',
      '............',
    ],
  },
  7: {
    body: [
      'xxxxxxxxxxxx',
      '.xxxxxxxxxx.',
      'xxxxxxxxxxxx',
      'xxxxxxxxxxxx',
      'xxxxxxxxxxxx',
      '.xxxxxxxxxx.',
      '.xxxxxxxxxx.',
    ],
    item: [
      '............',
      '..WW....WW..',
      '.WWW....WWW.',
      '.WWW....WWW.',
      '..WW....WW..',
      '..WW....WW..',
      '............',
    ],
  },
  8: {
    body: [
      '............',
      '............',
      '..xxxxxxxx..',
      '.xxxxxxxxxx.',
      'xxxxxxxxxxxx',
      'xxxxxxxxxxxx',
    ],
    item: [
      '..o..oo..o..',
      '.oyooyyooyo.',
      '.oyyyyyyyyo.',
      '.oyXyyyyXyo.',
      '.oooooooooo.',
      '............',
    ],
  },
};
