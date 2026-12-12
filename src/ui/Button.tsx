import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'game';

export type ButtonProps = {
  label: string;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
};

const TEXT_COLOR: Record<ButtonVariant, ColorToken> = {
  primary: 'onPrimary',
  secondary: 'text',
  ghost: 'link',
  game: 'text',
};

export function Button({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
}: ButtonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const textColor = TEXT_COLOR[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.content}>
        {icon ? (
          <Ionicons name={icon} size={20} color={theme.color[textColor]} accessible={false} />
        ) : null}
        <Text variant="bodyStrong" color={textColor}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: t.size.buttonHeight,
    minWidth: t.touchTarget,
    borderRadius: t.radius.button,
    paddingHorizontal: t.space[20],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  primary: { backgroundColor: t.color.primary },
  secondary: {
    backgroundColor: t.color.surface,
    borderColor: t.color.border,
    borderWidth: t.size.cardBorder,
  },
  ghost: { backgroundColor: 'transparent' },
  game: {
    backgroundColor: t.color.accent,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.pill,
    boxShadow: t.shadow.game,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
}));
