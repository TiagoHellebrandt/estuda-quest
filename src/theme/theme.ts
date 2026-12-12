import { tokens } from './tokens';

// O tema é o conjunto de tokens que a interface lê. Um tema escuro seria outro objeto com a
// mesma forma, trocado pelo ThemeProvider, sem mexer nos componentes.
export type Theme = {
  [K in keyof typeof tokens]: K extends 'color'
    ? Record<keyof typeof tokens.color, string>
    : (typeof tokens)[K];
};

export const theme: Theme = tokens;
