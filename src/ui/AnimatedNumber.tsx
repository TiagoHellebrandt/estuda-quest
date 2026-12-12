import { makeStyles } from '../theme/makeStyles';
import type { ColorToken, TypographyToken } from '../theme/tokens';
import { Text } from './Text';
import { useAnimatedNumber } from './useAnimatedNumber';

export type AnimatedNumberProps = {
  value: number;
  variant?: TypographyToken;
  color?: ColorToken;
  duration?: number;
  accessibilityLabel?: (formatted: string) => string;
};

// Inteiro com ponto de milhar (1.240), sem depender do Intl do aparelho.
export function formatNumber(n: number): string {
  const rounded = Math.round(n);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-${digits}` : digits;
}

export function AnimatedNumber({
  value,
  variant = 'score',
  color,
  duration,
  accessibilityLabel,
}: AnimatedNumberProps) {
  const styles = useStyles();
  const shown = useAnimatedNumber(value, duration);
  const final = formatNumber(value);
  return (
    <Text
      testID="animated-number"
      variant={variant}
      color={color}
      accessibilityLabel={accessibilityLabel ? accessibilityLabel(final) : final}
      accessibilityLiveRegion="polite"
      style={styles.digits}
    >
      {formatNumber(shown)}
    </Text>
  );
}

const useStyles = makeStyles(() => ({ digits: { fontVariant: ['tabular-nums'] } }));
