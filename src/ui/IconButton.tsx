import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';

export type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  variant?: 'plain' | 'filled';
  color?: ColorToken;
  disabled?: boolean;
};

const ICON_SIZE = 24;

export function IconButton({
  icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  variant = 'plain',
  color,
  disabled = false,
}: IconButtonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const iconColor = theme.color[color ?? (variant === 'filled' ? 'onPrimary' : 'text')];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        variant === 'filled' && styles.filled,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={ICON_SIZE} color={iconColor} accessible={false} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minWidth: t.touchTarget,
    minHeight: t.touchTarget,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: t.color.primary },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
}));
