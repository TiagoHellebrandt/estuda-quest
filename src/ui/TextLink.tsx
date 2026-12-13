import { Pressable } from 'react-native';

import type { TypographyToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TextLinkProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  variant?: TypographyToken;
};

/** Link sublinhado no meio do texto (o <a> dos protótipos); o toque chega a 48 dp pela folga. */
export function TextLink({
  label,
  accessibilityLabel,
  onPress,
  variant = 'leadStrong',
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
      style={{ minHeight: line }}
    >
      <Text variant={variant} color="link" style={styles.underline}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles(() => ({
  underline: { textDecorationLine: 'underline' },
}));
