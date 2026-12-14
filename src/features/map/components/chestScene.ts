// O cenário do baú, copiado de docs/prototype/source/Carta.dc.html. Posições em pixels do
// protótipo (390 de largura), já sem os 64 do cabeçalho: o palco começa abaixo dele.

const HEADER = 64;
const y = (pageTop: number) => pageTop - HEADER;

export const CHEST_SCENE = {
  width: 390,
  height: 844 - HEADER,
  // a trilha que sobe até a clareira do baú (o path de 64 e o de 52 do protótipo)
  pathX: 195,
  pathTop: y(330),
  pathEdge: 64,
  pathFill: 52,
  clearing: { cx: 195, cy: y(300), rx: 120, ry: 64 },
  trees: [
    { left: -10, top: y(120), size: 70 },
    { left: 310, top: y(150), size: 60 },
    { left: 300, top: y(560), size: 50 },
    { left: 20, top: y(600), size: 50 },
  ],
  // o .chestglow anima a opacidade entre 0,35 e 0,8; o app fica no meio
  glow: { left: 105, top: y(215), width: 180, height: 150, opacity: 0.6 },
  chest: { left: 141, top: y(252), pixel: 6 },
  hero: { left: 139, top: y(366), width: 112 },
  // o .walkin: o personagem sobe 300 px até o baú
  heroWalk: 300,
  // os pergaminhos de fora do baú aberto, numa caixa de 200 × 100 em (95, 150)
  scrollBox: { left: 95, top: y(150) },
  scroll: { width: 20, height: 46, rod: 8, paperInset: 3 },
  tag: { left: 95 + 44, top: y(150) - 34 },
} as const;

/** Onde fica o pergaminho i de fora do baú: em leque, como o .popl do protótipo. */
export function chestScrollSpot(i: number) {
  return {
    left: CHEST_SCENE.scrollBox.left + 44 + i * 24,
    top: CHEST_SCENE.scrollBox.top + Math.abs(i - 2) * 8 + 10,
    rotate: (i - 2) * 10,
  };
}

/** Os pergaminhos dentro do baú aberto (o terceiro svg do baú no protótipo), 18 × 14. */
export const CHEST_SCROLLS_ROWS = [
  '..................',
  '..................',
  '..................',
  '..oAAAo.oAAAo.....',
  '..oABAo.oABAo.oAo.',
  '..ooooo.ooooo.oBo.',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
] as const;
