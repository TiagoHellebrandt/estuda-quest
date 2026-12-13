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
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3'],
<<<<<<< HEAD
  doc: ['M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6'],
  target: [
    'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  ],
  flag: ['M4 21V4h13l-2 4 2 4H4'],
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z'],
  check: ['M5 12l5 5L20 7'],
=======
  bulb: ['M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z'],
  warning: [
    'M12 8v5M12 16.5h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  ],
  wifiOff: [
    'M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18',
  ],
>>>>>>> d331c71 (wip: F13-T11 - previous work)
} as const;

export type GameIconName = keyof typeof GAME_ICONS;
