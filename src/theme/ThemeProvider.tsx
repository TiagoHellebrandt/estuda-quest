import type { ReactNode } from 'react';

import { theme as defaultTheme, type Theme } from './theme';
import { ThemeContext } from './ThemeContext';

type Props = { theme?: Theme; children: ReactNode };

export function ThemeProvider({ theme = defaultTheme, children }: Props) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
