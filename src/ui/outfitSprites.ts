// Arte das 7 roupas do guarda-roupa, copiada de docs/prototype/source/PerfilNovo.dc.html: cada
// roupa é um recorte do personagem. `body` é a silhueta do corpo por trás ('x'); `item` é a roupa,
// com as letras da paleta do personagem (characterColors). '.' é transparente.

export type OutfitSprite = {
  /** Largura do desenho em dp no protótipo; o pixel é a largura dividida pelas colunas. */
  readonly width: number;
  /** Largura na grade da coleção completa (SubiuNivelMax.dc.html), só a roupa, sem o corpo. */
  readonly compactWidth: number;
  readonly body: readonly string[];
  readonly item: readonly string[];
};

/** Pelo nível que libera a roupa (2 a 8). */
export const OUTFIT_SPRITES: Readonly<Record<number, OutfitSprite>> = {
  2: {
    width: 64,
    compactWidth: 32,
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
    width: 55,
    compactWidth: 33,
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
    width: 64,
    compactWidth: 32,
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
    width: 60,
    compactWidth: 36,
    body: ['.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.'],
    item: ['............', '.oFWFooFWFo.', '.oWWWooWWWo.'],
  },
  6: {
    width: 60,
    compactWidth: 36,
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
    width: 60,
    compactWidth: 36,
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
    width: 60,
    compactWidth: 36,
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
