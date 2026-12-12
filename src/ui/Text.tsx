import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import type { ColorToken, TypographyToken } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type TextProps = RNTextProps & {
  variant?: TypographyToken;
  color?: ColorToken;
};

const HEADERS: readonly TypographyToken[] = ['title', 'subtitle'];

// Todo texto do app passa por aqui: fonte, tamanho e cor só pelos tokens.
export function Text({ variant = 'body', color = 'text', style, ...rest }: TextProps) {
  const theme = useTheme();
  const shadow = variant === 'highlight' ? theme.textShadow.highlight : null;
  return (
    <RNText
      accessibilityRole={HEADERS.includes(variant) ? 'header' : undefined}
      maxFontSizeMultiplier={2}
      {...rest}
      style={[theme.typography[variant], { color: theme.color[color] }, shadow, style]}
    />
  );
}
