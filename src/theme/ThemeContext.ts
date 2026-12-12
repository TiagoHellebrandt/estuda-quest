import { createContext } from 'react';

import { theme, type Theme } from './theme';

export const ThemeContext = createContext<Theme>(theme);
