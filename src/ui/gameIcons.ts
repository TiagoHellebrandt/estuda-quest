// Os ícones de traço dos protótipos (docs/prototype/source), no quadro 24 × 24.
export const GAME_ICONS = {
  missions: [
    'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  ],
  ranking: ['M5 20V10h4v10M10 20V4h4v16M15 20v-7h4v7'],
  chest: ['M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v9H3z', 'M3 12h18M10.5 12v3h3v-3'],
  achievements: [
    'M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 20h8M5 5H3v2a3 3 0 0 0 3 3M19 5h2v2a3 3 0 0 1-3 3',
  ],
  profile: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'],
  bell: ['M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0'],
  back: ['M15 5l-7 7 7 7'],
  // a seta do cartão que abre os detalhes (Conquistas.dc.html)
  chevron: ['M9 6l6 6-6 6'],
  // mostrar e esconder a senha (Entrar.dc.html)
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  eyeOff: [
    'M17.9 17.9A10 10 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 4.1-5.1M9.9 5.2A9 9 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2M3 3l18 18',
  ],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3'],
  // duas pessoas, no cartão vazio de Seguindo (SeguindoVazio.dc.html)
  people: [
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM1 21a8 8 0 0 1 16 0M17 3.5a4 4 0 0 1 0 7.5M23 21a8 8 0 0 0-5-7.4',
  ],
  doc: ['M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6'],
  target: [
    'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  ],
  flag: ['M4 21V4h13l-2 4 2 4H4'],
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z'],
  check: ['M5 12l5 5L20 7'],
  cross: ['M6 6l12 12M18 6L6 18'],
  // o dado do Sortear visual (Avatar.dc.html): no HTML os pontos são traços de 0,01 com ponta
  // redonda, que o react-native-svg quase não desenha; aqui são traços de 0,5, do mesmo jeito
  dice: [
    'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z',
    'M8.75 9h.5M14.75 9h.5M8.75 15h.5M14.75 15h.5',
  ],
  // a lâmpada do botão da dica e o relógio do aviso de saída (PerguntaErrou, PerguntaSaiuDoApp)
  hint: [
    'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
  ],
  clock: ['M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M12 9v4l2 2M9 2h6'],
  bulb: ['M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z'],
  warning: [
    'M12 8v5M12 16.5h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  ],
  lock: ['M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4'],
  // o escudo do domingo na semana do streak (Perfil.dc.html)
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  settings: [
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  ],
  // as linhas das Configurações (Configuracoes.dc.html)
  mail: ['M3 5h18v14H3zM3 6l9 7 9-7'],
  activity: ['M4 12h3l3-8 4 16 3-8h3'],
  sound: ['M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14'],
  time: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2'],
  gem: ['M6 3h12l4 6-10 12L2 9zM2 9h20M12 21L8 9l4-6 4 6z'],
  help: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'],
  wifiOff: [
    'M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18',
  ],
} as const;

export type GameIconName = keyof typeof GAME_ICONS;
