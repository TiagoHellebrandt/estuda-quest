// Único lugar com cor, fonte, espaço, raio, sombra e duração do app.
// Os valores vêm de design-system/tokens.json (aprovado em 11/12/2026), e o tokens.test.ts
// confere um contra o outro. Os componentes usam só tokens.color, nunca a paleta direto.

export const palette = {
  'marca.azul': '#45A2DA',
  'marca.lima': '#B8CD00',
  'marca.marinho': '#022940',
  'marca.indigo': '#494092',
  'marca.laranja': '#E95B0C',
  'app.azul': '#00A3DE',
  'app.laranja': '#FF7203',
  'app.fundo': '#EFEFF7',
  'app.verde': '#00B117',
  'app.vermelho': '#FF4D40',
  'app.ardosia': '#546572',
  'app.letra': '#EBEFF0',
  'app.borda': '#DCDCDC',
  'app.texto': '#203444',
  'app.inativo': '#8F8F90',
  'jogo.roxo': '#8C3FFF',
  'jogo.roxoEscuro': '#7B3FE4',
  'jogo.amarelo': '#FFE140',
  'jogo.ambar': '#FFB800',
  'jogo.laranja': '#FF7240',
  'jogo.lima': '#C5FF40',
  'jogo.menta': '#40FFD7',
  'jogo.rosa': '#F267D4',
  'jogo.contorno': '#000000',
  'jogo.azul': '#0EA5E9',
  'jogo.lampadaGasta': '#33566B',
  'jogo.lampadaGastaTraco': '#86A8BC',
  'jogo.pergaminhoClaro': '#E7C98A',
  'jogo.pergaminhoEscuro': '#C49A52',
  'jogo.pergaminhoPapel': '#F7E9C4',
  'jogo.pergaminhoBastao': '#D8B56F',
  'jogo.pergaminhoTinta': '#B89A5C',
  'jogo.pergaminhoLinha': '#E2CD97',
  'jogo.pergaminhoCampo': '#FFF8E4',
  'jogo.brilhoBau': '#FFF6C2',
  'jogo.raio': '#FFE140',
  'suave.azul': '#E1F0FF',
  'suave.verde': '#EAFFF2',
  'suave.vermelho': '#FFEAEA',
  'suave.roxo': '#ECE0FF',
  'suave.lavanda': '#EFE4FF',
  'suave.gelo': '#B9D7EA',
  'suave.pergaminho': '#FFFDF5',
  'suave.aviso': '#FFF4D6',
  'neutro.branco': '#FFFFFF',
  'neutro.brancoTrilho': '#FFFFFF',
  'neutro.brancoBarra': '#FFFFFF',
  'neutro.brancoVidro': '#FFFFFF',
  'neutro.brancoVidroBorda': '#FFFFFF',
  'neutro.cinza150': '#E9EDF3',
  'neutro.cinza50': '#F6F6FA',
  'neutro.cinza100': '#F4F4F4',
  'neutro.cinza200': '#E3E6EA',
  'neutro.cinza300': '#D6DADD',
  'neutro.cinza700': '#3D4B57',
  'acessivel.azul': '#005C99',
  'acessivel.verde': '#00800F',
  'acessivel.vermelho': '#C9281C',
  'acessivel.borda': '#858585',
  'avatar.pele0': '#FCE0C8',
  'avatar.pele1': '#F1C9A5',
  'avatar.pele2': '#D9A47C',
  'avatar.pele3': '#A86F4C',
  'avatar.pele4': '#6E4630',
  'avatar.pele5': '#5C3A24',
  'avatar.cabelo0': '#1D1530',
  'avatar.cabelo1': '#5A3825',
  'avatar.cabelo2': '#C98A3D',
  'avatar.cabelo3': '#E0503A',
  'avatar.cabelo4': '#8C3FFF',
  'avatar.cabelo5': '#D9B061',
  'avatar.roupa0': '#00A3DE',
  'avatar.roupa1': '#8C3FFF',
  'avatar.roupa2': '#FF7240',
  'avatar.roupa3': '#C5FF40',
  'avatar.roupa4': '#F267D4',
  'mapa.grama': '#A9D98F',
  'mapa.gramaXadrez': '#9FD185',
  'mapa.trilha': '#8A5A2B',
  'mapa.trilhaMiolo': '#EFD9A6',
  'mapa.trilhaPedra': '#E1C68F',
  'mapa.arvore': '#2F9E44',
  'mapa.arvoreClara': '#5CC16B',
  'mapa.tronco': '#7A4A22',
  'mapa.agua': '#5EC8FF',
  'mapa.aguaBorda': '#3AA6DD',
  'mapa.sombra': '#14281E',
  'mapa.bauCinzaContorno': '#242424',
  'mapa.bauCinzaTampa': '#5A5A5A',
  'mapa.bauCinzaMadeira': '#686868',
  'mapa.campo': '#A9D98F',
  'mapa.campoXadrez': '#9FD185',
  'pixel.contorno': '#1D1530',
  'pixel.brilho': '#F7FBFF',
  'pixel.sombra': '#141C26',
  'pixel.bochecha': '#FF9DB0',
  'pixel.boca': '#8A2A3A',
  'pixel.sapato': '#3A2E4F',
  'pixel.sola': '#5A4D70',
  'pixel.couro': '#8A5A2B',
  'pixel.lente': '#5EC8FF',
  'pixel.calcaSombra': '#2D4C64',
  'pixel.gotaClara': '#B9BFC7',
  'pixel.gotaEscura': '#8A8F99',
  'pixel.ceuChuva': '#3A4A63',
  'pixel.gramaChuva': '#4B6B52',
  'pixel.gramaChuvaBorda': '#3B5741',
  'pixel.chuva': '#5B8FD6',
  'pixel.nuvem': '#A9C4E0',
  'pixel.fumaca': '#B8C2CC',
} as const;

const color = {
  // fundos
  background: palette['app.fundo'],
  surface: palette['neutro.branco'],
  header: palette['app.azul'],
  celebration: palette['jogo.roxo'],
  question: palette['neutro.branco'],
  dark: palette['marca.marinho'], // topo do Plano
  // texto
  text: palette['marca.marinho'],
  textSecondary: palette['app.ardosia'],
  link: palette['acessivel.azul'],
  onPrimary: palette['marca.marinho'], // 5,23 sobre o azul; o branco do app atual dá 2,88
  onCelebration: palette['neutro.branco'], // 4,92 sobre o roxo
  onDark: palette['neutro.branco'], // 15,07 sobre o marinho
  onDarkSecondary: palette['suave.gelo'], // 10,02 sobre o marinho
  // ação
  primary: palette['app.azul'],
  accent: palette['jogo.amarelo'],
  // resposta: sempre com ícone e texto, nunca só a cor
  success: palette['acessivel.verde'],
  successSurface: palette['suave.verde'],
  danger: palette['acessivel.vermelho'],
  dangerSurface: palette['suave.vermelho'],
  selected: palette['suave.azul'],
  // derivado: o design system não tem aviso; usa o laranja do streak, com texto marinho (5,55)
  warning: palette['jogo.laranja'],
  onWarning: palette['marca.marinho'],
  // faixa Sem internet do protótipo Offline: marinho com texto branco
  offline: palette['marca.marinho'],
  onOffline: palette['neutro.branco'],
  // camada de jogo: só em pontos, streak, missões, conquistas e ranking
  points: palette['jogo.amarelo'],
  streak: palette['jogo.laranja'],
  achievement: palette['jogo.roxo'],
  ranking: palette['jogo.lima'],
  hint: palette['suave.roxo'],
  hintUsed: palette['jogo.lampadaGasta'],
  hintUsedStroke: palette['jogo.lampadaGastaTraco'], // 3,11 sobre a lâmpada gasta
  gameOutline: palette['jogo.contorno'],
  // bordas e ícones
  border: palette['acessivel.borda'], // 3,69 sobre branco
  divider: palette['app.borda'], // 1,37: só decorativo
  inactive: palette['app.inativo'],
  skeleton: palette['neutro.cinza300'],
  // Missões do dia (protótipo)
  accentText: palette['jogo.roxoEscuro'], // 4,8 na tela e 4,7 sobre o passo
  step: palette['suave.lavanda'],
  locked: palette['neutro.cinza50'],
  reading: palette['jogo.menta'],
  ringTrack: 'rgba(255, 255, 255, 0.25)', // neutro.brancoTrilho
  // Perfil (protótipos PerfilNovo e Perfil)
  xp: palette['jogo.lima'],
  xpTrack: 'rgba(255, 255, 255, 0.55)', // neutro.brancoBarra
  lockedTag: palette['neutro.cinza200'],
  onLockedTag: palette['neutro.cinza700'], // 8,1 sobre a etiqueta
  ownedBorder: palette['suave.gelo'], // só decorativo: a roupa liberada tem nome e etiqueta
  parchment: palette['suave.pergaminho'], // cartão da questão (PerguntaAberta)
  field: palette['mapa.campo'], // chão atrás do pergaminho
  onAnswer: palette['neutro.branco'], // letra no quadrado da certa (5,13) e da errada (5,52)
  pipPending: palette['neutro.cinza300'], // traço das questões que faltam: decorativo
  away: palette['suave.aviso'], // aviso de saída do app (PerguntaSaiuDoApp)
  awayBorder: palette['jogo.ambar'], // contorno decorativo: o texto e o ícone levam o sentido
  hintCursor: palette['jogo.roxo'], // cursor ▌ da dica enquanto a IA escreve
  // Subiu de nível (SubiuNivel e SubiuNivelMax): tudo sobre o marinho
  onDarkAccent: palette['jogo.lima'], // 12,74 sobre o marinho
  darkBorder: palette['neutro.branco'], // contorno do Voltar às missões, 15,07
  glass: 'rgba(255, 255, 255, 0.08)', // neutro.brancoVidro
  glassBorder: 'rgba(255, 255, 255, 0.2)', // neutro.brancoVidroBorda: decorativo
  nextOutfit: palette['neutro.cinza150'],
  rays: 'rgba(255, 225, 64, 0.18)', // jogo.raio: #ffe140 a 18%, só decorativo
} as const;

// Cor na faixa ou no ícone; o texto fica em marinho. Nunca nas alternativas.
const subject = {
  portugues: { color: '#EF4444', surface: '#FFEAEA' },
  matematica: { color: '#005C99', surface: '#E1F0FF' },
  biologia: { color: '#22C55E', surface: '#EAFFF2' },
  fisica: { color: '#7C3AED', surface: '#ECE0FF' },
  quimica: { color: '#06B6D4', surface: '#DAFAFF' },
  historia: { color: '#A16207', surface: '#F3E7D6' },
  geografia: { color: '#FF9D00', surface: '#FFF6E6' },
  filosofia: { color: '#4B4B4B', surface: '#EEEEEE' },
  sociologia: { color: '#FF008C', surface: '#FFE8F5' },
  literatura: { color: '#CFC800', surface: '#FFFEF0' },
  ingles: { color: '#0051FF', surface: '#EDF2FF' },
  espanhol: { color: '#FF0004', surface: '#FFE9E9' },
  artes: { color: '#13890D', surface: '#E9FFE8' },
} as const;

// Personagem: o índice é o do schema Avatar (skinTone e hairColor, de 0 a 5); as 5 primeiras
// cores de cada são as do protótipo. A roupa tem as 5 cores do protótipo.
const avatar = {
  skin: [
    palette['avatar.pele0'],
    palette['avatar.pele1'],
    palette['avatar.pele2'],
    palette['avatar.pele3'],
    palette['avatar.pele4'],
    palette['avatar.pele5'],
  ],
  hair: [
    palette['avatar.cabelo0'],
    palette['avatar.cabelo1'],
    palette['avatar.cabelo2'],
    palette['avatar.cabelo3'],
    palette['avatar.cabelo4'],
    palette['avatar.cabelo5'],
  ],
  shirt: [
    palette['avatar.roupa0'],
    palette['avatar.roupa1'],
    palette['avatar.roupa2'],
    palette['avatar.roupa3'],
    palette['avatar.roupa4'],
  ],
} as const;

// As cores do personagem em pixel art (as classes k-* do protótipo), por papel.
const character = {
  ...avatar,
  outline: palette['pixel.contorno'],
  eye: palette['pixel.contorno'],
  white: palette['neutro.branco'],
  blush: palette['pixel.bochecha'],
  mouth: palette['pixel.boca'],
  pants: palette['marca.marinho'],
  pantsShade: palette['pixel.calcaSombra'],
  shoes: palette['pixel.sapato'],
  sneakers: palette['jogo.laranja'],
  sole: palette['pixel.sola'],
  leather: palette['pixel.couro'],
  buckle: palette['jogo.amarelo'],
  coat: palette['pixel.brilho'],
  lens: palette['pixel.lente'],
  scarf: palette['jogo.laranja'],
  black: palette['jogo.contorno'],
} as const;

// Mapa do dia em pixel art (Trilha.dc.html). O contorno da trilha (path) fica a 3:1 da grama.
const map = {
  grass: palette['mapa.grama'],
  grassCheck: palette['mapa.gramaXadrez'],
  path: palette['mapa.trilha'],
  pathFill: palette['mapa.trilhaMiolo'],
  pathStone: palette['mapa.trilhaPedra'],
  tree: palette['mapa.arvore'],
  treeLight: palette['mapa.arvoreClara'],
  trunk: palette['mapa.tronco'],
  water: palette['mapa.agua'],
  waterEdge: palette['mapa.aguaBorda'],
  shadow: palette['mapa.sombra'],
  outline: palette['pixel.contorno'],
  wood: palette['pixel.couro'],
  gold: palette['jogo.amarelo'],
  lockedOutline: palette['mapa.bauCinzaContorno'],
  lockedTrim: palette['mapa.bauCinzaTampa'],
  lockedWood: palette['mapa.bauCinzaMadeira'],
  lockedGold: palette['app.borda'],
  flowerPink: palette['pixel.bochecha'],
  flowerYellow: palette['jogo.amarelo'],
  flowerWhite: palette['neutro.branco'],
  label: palette['marca.marinho'],
  nowTag: palette['jogo.amarelo'],
  doneTag: palette['jogo.lima'],
  doneCheck: palette['acessivel.verde'],
  // o selo BAÚ N do protótipo: branco a 85% sobre o chão
  lockedTagSurface: 'rgba(255, 255, 255, 0.85)',
  lockedTagText: palette['app.ardosia'],
  coach: palette['marca.marinho'],
  onCoach: palette['neutro.branco'],
  field: palette['mapa.campo'],
  fieldCheck: palette['mapa.campoXadrez'],
} as const;

/** O pergaminho da questão (PerguntaAberta): a faixa enrolada no alto, em degradê. */
const parchment = {
  rollLight: palette['jogo.pergaminhoClaro'],
  rollDark: palette['jogo.pergaminhoEscuro'],
  rollOutline: palette['pixel.contorno'],
  // o pergaminho que desenrola e os do baú aberto (Carta)
  paper: palette['jogo.pergaminhoPapel'],
  rod: palette['jogo.pergaminhoBastao'],
  ink: palette['jogo.pergaminhoTinta'],
  line: palette['jogo.pergaminhoLinha'],
  field: palette['jogo.pergaminhoCampo'],
  chestGlow: palette['jogo.brilhoBau'],
} as const;

// O confete do Subiu de nível, na ordem do protótipo (14 peças, uma cor por vez).
const confetti = [
  palette['jogo.amarelo'],
  palette['jogo.laranja'],
  palette['jogo.lima'],
  palette['jogo.rosa'],
  palette['jogo.menta'],
  palette['app.azul'],
  palette['jogo.roxo'],
] as const;

// Pixel art dos ícones do jogo (o fogo do streak), das cores do protótipo.
const pixel = {
  outline: palette['pixel.contorno'],
  light: palette['pixel.brilho'],
  shadow: palette['pixel.sombra'],
  flame: palette['jogo.laranja'],
  core: palette['jogo.amarelo'],
  // a gota do streak apagado (PerfilNovo.dc.html)
  dropLight: palette['pixel.gotaClara'],
  dropDark: palette['pixel.gotaEscura'],
} as const;

// A cena do Streak perdido (StreakPerdido.dc.html): céu fechado, chuva, chão apagado. Só decorativo:
// o sentido está no texto da folha branca.
const lostScene = {
  sky: palette['pixel.ceuChuva'],
  ground: palette['pixel.gramaChuva'],
  groundEdge: palette['pixel.gramaChuvaBorda'],
  rain: palette['pixel.chuva'],
  cloudEdge: palette['pixel.nuvem'],
  cloud: palette['pixel.gotaClara'],
  smoke: palette['pixel.fumaca'],
} as const;

export type FontWeight = 400 | 600 | 700 | 900;

// No Android, fonte própria não ganha peso nem itálico sintético: cada combinação é uma família.
// Os nomes são os do @expo-google-fonts/inter, carregados em ./fonts.
export function fontFamily(weight: FontWeight | number, italic: boolean): string {
  if (weight >= 900) return italic ? 'Inter_900Black_Italic' : 'Inter_900Black';
  if (weight >= 700) return italic ? 'Inter_700Bold_Italic' : 'Inter_700Bold';
  if (weight >= 600) return italic ? 'Inter_600SemiBold_Italic' : 'Inter_600SemiBold';
  return italic ? 'Inter_400Regular_Italic' : 'Inter_400Regular';
}

type TextStyleToken = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  textTransform?: 'uppercase';
};

function textStyle(size: number, weight: FontWeight, lineHeight: number, italic = false) {
  return {
    fontFamily: fontFamily(weight, italic),
    fontSize: size,
    lineHeight: Math.round(size * lineHeight),
  } satisfies TextStyleToken;
}

const typography = {
  score: textStyle(40, 900, 1.1, true),
  highlight: { ...textStyle(28, 900, 1.14, true), textTransform: 'uppercase' as const },
  title: textStyle(24, 700, 1.25),
  subtitle: textStyle(18, 700, 1.3),
  body: textStyle(16, 400, 1.5),
  bodyStrong: textStyle(16, 700, 1.5),
  caption: textStyle(14, 400, 1.4),
  badge: textStyle(12, 900, 1.2, true),
  headerTitle: textStyle(20, 700, 1.21),
  headerLabel: textStyle(14, 700, 1.21),
  counter: textStyle(15, 900, 1.21, true),
  tab: textStyle(11, 600, 1.21),
  tabActive: textStyle(11, 700, 1.21),
  summaryTitle: textStyle(20, 900, 1.21),
  ringCount: textStyle(20, 900, 1.21, true),
  cardTitle: textStyle(16, 900, 1.21),
  itemTitle: textStyle(16, 700, 1.21),
  note: textStyle(14, 400, 1.21),
  noteBold: textStyle(14, 700, 1.21),
  step: textStyle(14, 400, 1.45),
  reward: textStyle(14, 900, 1.21, true),
  fine: textStyle(13, 400, 1.21),
  fineSemi: textStyle(13, 600, 1.21),
  fineBold: textStyle(13, 700, 1.21),
  fineBlack: textStyle(13, 900, 1.21),
  bigNumber: textStyle(56, 900, 1, true),
  planTitle: textStyle(20, 900, 1.21),
  price: textStyle(22, 900, 1.21),
  priceNote: textStyle(15, 700, 1.21),
  label: textStyle(14, 700, 1.21),
  bodyMedium: textStyle(16, 600, 1.21),
  small: textStyle(13, 400, 1.6),
  smallStrong: textStyle(13, 700, 1.6),
  tag: textStyle(11, 900, 1.21),
  bodyLong: textStyle(14, 400, 1.5),
  footnote: textStyle(12, 400, 1.45),
  mapTag: textStyle(12, 700, 1.21),
  mapCardTitle: textStyle(15, 700, 1.21),
  mapCardCount: textStyle(15, 600, 1.21),
  mapCardItem: textStyle(14, 600, 1.21),
  profileLevel: textStyle(15, 900, 1.21),
  profileWeek: textStyle(15, 600, 1.21),
  profileXp: textStyle(12, 900, 1.21),
  streakZero: textStyle(22, 900, 1.21, true),
  streakLabel: { ...textStyle(12, 900, 1.21), letterSpacing: 0.6 },
  rowTitle: textStyle(15, 700, 1.21),
  outfitName: textStyle(12, 700, 1.2),
  achievementNote: textStyle(12, 600, 1.21),
  wardrobeNote: textStyle(13, 400, 1.45),
  statement: textStyle(19, 700, 1.35),
  miniSemi: textStyle(12, 600, 1.21),
  miniBold: textStyle(12, 700, 1.21),
  miniBlack: textStyle(12, 900, 1.21),
  sheetText: textStyle(15, 400, 1.45),
  chestTag: textStyle(13, 900, 1.21, true),
  hintBody: textStyle(15, 400, 1.5),
  levelUpKicker: textStyle(16, 700, 1.21),
  levelUpTitle: textStyle(26, 700, 1.21),
  captionStrong: textStyle(14, 700, 1.4),
  levelUpButton: textStyle(17, 900, 1.21),
  lostNumber: textStyle(24, 900, 1.21, true),
} as const;

export const tokens = {
  color,
  subject,
  avatar,
  character,
  map,
  parchment,
  confetti,
  pixel,
  lostScene,
  typography,
  space: { 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32 },
  radius: {
    chip: 10,
    button: 10,
    alternative: 14,
    card: 10,
    shortcut: 16,
    gameCard: 20,
    pill: 100,
    tile: 12,
    tag: 6,
  },
  size: {
    screenMargin: 20,
    alternativeHeight: 70,
    alternativeGap: 16,
    letter: 40,
    buttonHeight: 50,
    chipHeight: 48,
    gameBorder: 3,
    cardBorder: 1,
    cardGap: 16,
    headerHeight: 64,
    headerMargin: 12,
    headerButton: 44,
    bellButton: 40,
    tabBarHeight: 76,
    tabCenter: 56,
    headerGap: 10,
    sealGap: 5,
    pointsGap: 6,
    sealInset: 7,
    sealPadding: 10,
    pointsPaddingV: 5,
    pointsPaddingH: 11,
    diamond: 10,
    flamePixel: 2.5,
    tabBarPadding: 6,
    tabGap: 3,
    tabCenterGap: 2,
    tabCenterRise: 22,
    ring: 72,
    ringRadius: 29,
    ringStroke: 9,
    missionIcon: 44,
    sealBorder: 2,
    missionBar: 10,
    outfitBoxWidth: 64,
    outfitBoxHeight: 58,
    outfitPixel: 4,
    tallButton: 52,
    stepDot: 26,
    countWidth: 54,
    panelPaddingV: 14,
    listGap: 10,
    claimOutline: 3,
    bulb: 48,
    planBand: 300,
    planGap: 14,
    planCardPaddingV: 14,
    tagPaddingV: 3,
    tagPaddingH: 7,
    planButton: 52,
    mapTile: 30,
    mapWidth: 390,
    mapHeight: 1230,
    mapCheck: 26,
    mapCardHeight: 60,
    mapCardIcon: 34,
    mapCardPaddingV: 8,
    mapCardPaddingH: 14,
    mapBar: 8,
    mapItemBar: 6,
    mapChevron: 22,
    mapCount: 56,
    mapTagPaddingH: 10,
    mapCheckBadge: 26,
    mapCoachPaddingV: 8,
    mapCoachPaddingH: 12,
    profileFrameWidth: 96,
    profileFrameHeight: 112,
    profileCharacter: 80,
    profileHeaderTop: 18,
    profileGap: 14,
    xpBar: 10,
    xpBorder: 2,
    streakTile: 56,
    achievementTile: 46,
    achievementBar: 8,
    outfitArt: 56,
    outfitBorder: 2,
    dropPixel: 4,
    starPixel: 3,
    timer: 52,
    timerRadius: 21,
    timerStroke: 6,
    pipWidth: 22,
    pipHeight: 6,
    parchmentRoll: 14,
    alternativeMin: 58,
    alternativeBorder: 2,
    chosenBorder: 3,
    stopPaddingH: 14,
    levelUpTop: 28,
    levelUpGap: 10,
    levelTagPaddingV: 4,
    levelTagPaddingH: 18,
    levelUpCharacter: 128,
    levelUpStage: 190,
    levelUpRays: 300,
    levelUpRaysTop: 96,
    levelUpButton: 54,
    levelUpCardPaddingV: 10,
    nextOutfitWidth: 60,
    nextOutfitHeight: 52,
    collectionWidth: 42,
    collectionHeight: 40,
    collectionGap: 6,
    confetti: 10,
    confettiFall: 560,
    weekDay: 36,
    weekBorder: 2,
    weekFlamePixel: 2,
    weekRing: 3,
    weekRingOffset: 2,
    weekTop: 14,
    lostStage: 390,
    lostGround: 420,
    lostGroundEdge: 6,
    lostCloudX: 120,
    lostCloudY: 150,
    lostCloudPixel: 8,
    lostRainX: 12,
    lostRainY: 44,
    lostRainStep: 14,
    lostRainWidth: 3,
    lostRainHeight: 12,
    lostRainFall: 34,
    lostCharacterX: 96,
    lostCharacterY: 280,
    lostCharacter: 96,
    lostDropX: 200,
    lostDropY: 300,
    lostDropGap: 22,
    lostSmokeStep: 10,
    lostDropPixel: 5,
    lostSmoke: 18,
    lostSmokeRise: 60,
    lostSheetTop: 22,
    lostSheetBottom: 26,
    lostTileGap: 10,
    lostTilePaddingV: 10,
  },
  // boxShadow do RN 0.81 (nova arquitetura) desenha a sombra dura igual no iOS e no Android
  shadow: {
    card: '0px 2px 16px 0px rgba(0, 0, 0, 0.06)',
    game: '3px 3px 0px 0px #000000',
    gameStrong: '5px 6px 0px 0px #000000',
    gameSmall: '2px 2px 0px 0px #000000',
    mapCoach: '0px 4px 12px 0px rgba(0, 0, 0, 0.2)',
    mapCard: '0px 2px 16px 0px rgba(0, 0, 0, 0.08)',
    sheetUp: '0px -2px 16px 0px rgba(0, 0, 0, 0.08)',
  },
  textShadow: {
    highlight: {
      textShadowColor: '#000000',
      textShadowOffset: { width: 3, height: 3 },
      textShadowRadius: 0,
    },
  },
  motion: {
    fast: 150,
    medium: 300,
    celebration: 600,
    scrollUnroll: 1600,
    scrollSwap: 1500,
    heroArrive: 2100,
    rays: 10000,
    confetti: 2000,
    rain: 900,
    smoke: 2400,
    easing: [0.25, 0.1, 0.25, 1] as const,
  },
  touchTarget: 48,
} as const;

export type Tokens = typeof tokens;
export type ColorToken = keyof typeof color;
export type SubjectName = keyof typeof subject;
export type TypographyToken = keyof typeof typography;
export type SpaceToken = keyof typeof tokens.space;
