// Pixel art dos protótipos (docs/prototype/source), em linhas de texto como o fogo do Flame.
// o = contorno; as outras letras dizem a cor em quem desenha.

/** A gota do streak apagado, 8 × 10 (PerfilNovo.dc.html). Z = luz, g = sombra. */
export const DROP_ROWS = [
  '...o....',
  '..oZo...',
  '..oZZo..',
  '.oZZZo..',
  '.oZgZZo.',
  'oZZggZZo',
  'oZggggZo',
  'oZgZZgZo',
  '.oZggZo.',
  '..oooo..',
] as const;

/** A estrela da conquista liberada, 9 × 9 (Perfil.dc.html). Y = amarelo. */
export const STAR_ROWS = [
  '....o....',
  '...oYo...',
  'oooYYYooo',
  'oYYYYYYYo',
  '.oYYYYYo.',
  '..oYYYo..',
  '.oYYoYYo.',
  '.oYo.oYo.',
  '.oo...oo.',
] as const;

/** A nuvem de chuva do Streak perdido, 12 × 5 (StreakPerdido.dc.html). Q = contorno claro, Z = nuvem. */
export const CLOUD_ROWS = [
  '...QQQQ.....',
  '.QQZZZZQQQQ.',
  'QZZZZZZZZZZQ',
  'QZZZZZZZZZZQ',
  '.QQQQQQQQQQ.',
] as const;
