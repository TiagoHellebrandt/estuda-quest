import { Pressable, type ViewStyle } from 'react-native';

import type { ColorToken, TypographyToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TextLinkProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  variant?: TypographyToken;
  color?: ColorToken;
};

/** Link sublinhado no meio do texto (o <a> dos protótipos); o toque chega a 48 dp pela folga. */
export function TextLink({
  label,
  accessibilityLabel,
  onPress,
  variant = 'leadStrong',
  color = 'link',
}: TextLinkProps) {
  const styles = useStyles();
  const theme = useTheme();
  const line = theme.typography[variant].lineHeight;
  const slop = Math.max(0, (theme.touchTarget - line) / 2);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      hitSlop={{ top: slop, bottom: slop }}
      style={styles[variant]}
    >
      <Text variant={variant} color={color} style={styles.underline}>
        {label}
      </Text>
    </Pressable>
  );
}

// Uma altura mínima por variante: a linha do texto, para o toque não ficar menor que ela.
const useStyles = makeStyles((theme) => {
  const variants = Object.keys(theme.typography) as TypographyToken[];
  const lines = Object.fromEntries(
    variants.map((variant) => [variant, { minHeight: theme.typography[variant].lineHeight }]),
  ) as Record<TypographyToken, ViewStyle>;
  return { underline: { textDecorationLine: 'underline' as const }, ...lines };
});
