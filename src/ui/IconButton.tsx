import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { GameIcon } from './GameIcon';
import type { GameIconName } from './gameIcons';
import type { IconName } from './icons';

export type IconButtonProps = {
  icon?: IconName;
  /** Ícone de traço dos protótipos (GameIcon), no lugar do Ionicons. */
  gameIcon?: GameIconName;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  /**
   * 'sky': o quadrado branco a 85% sobre o céu do Entrar (Voltar); 'field': o olho dentro do campo
   * de senha; 'surface': o quadrado branco sólido sobre o céu do Criar avatar (Fechar, Sortear
   * visual). Os três têm 44 no protótipo e chegam a 48 dp pela folga.
   */
  variant?: 'plain' | 'filled' | 'sky' | 'field' | 'surface';
  color?: ColorToken;
  disabled?: boolean;
};

const ICON_SIZE = 24;
const GAME_ICON_SIZE = 22;

export function IconButton({
  icon,
  gameIcon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  variant = 'plain',
  color,
  disabled = false,
}: IconButtonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const colorToken = color ?? (variant === 'filled' ? 'onPrimary' : 'text');
  const iconColor = theme.color[colorToken];
  const small = variant === 'sky' || variant === 'field' || variant === 'surface';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={small ? (theme.touchTarget - theme.size.headerButton) / 2 : 4}
      style={({ pressed }) => [
        styles.base,
        variant === 'filled' && styles.filled,
        small && styles.small,
        variant === 'sky' && styles.sky,
        variant === 'surface' && styles.surface,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {gameIcon ? (
        <GameIcon name={gameIcon} size={GAME_ICON_SIZE} color={colorToken} strokeWidth={2.1} />
      ) : icon ? (
        <Ionicons name={icon} size={ICON_SIZE} color={iconColor} accessible={false} />
      ) : null}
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
  small: {
    minWidth: t.size.headerButton,
    minHeight: t.size.headerButton,
    width: t.size.headerButton,
    height: t.size.headerButton,
  },
  sky: { backgroundColor: t.welcome.onSky, borderRadius: t.radius.button },
  surface: { backgroundColor: t.color.surface, borderRadius: t.radius.button },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
}));
