import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';
import { Text } from './Text';

export type ButtonVariant =
<<<<<<< HEAD
  'primary' | 'primaryGame' | 'secondary' | 'ghost' | 'game' | 'claim' | 'celebration';
=======
  'primary' | 'secondary' | 'outline' | 'ghost' | 'game' | 'claim' | 'celebration';
>>>>>>> ccb81d8 (wip: F13-T04 - previous work)

export type ButtonProps = {
  label: string;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
  /** O botão de 52 dos protótipos do jogo. */
  tall?: boolean;
};

const TEXT_COLOR: Record<ButtonVariant, ColorToken> = {
  primary: 'onPrimary',
  primaryGame: 'onPrimary',
  secondary: 'text',
  outline: 'text',
  ghost: 'link',
  game: 'text',
  claim: 'text',
  celebration: 'onCelebration',
};

export function Button({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  tall = false,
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
        tall && styles.tall,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.content}>
        {icon ? (
          <Ionicons name={icon} size={20} color={theme.color[textColor]} accessible={false} />
        ) : null}
        <Text variant={tall ? 'itemTitle' : 'bodyStrong'} color={textColor}>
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
  // "Abrir o primeiro baú" (PerfilNovo.dc.html): o azul com contorno e sombra dura do jogo
  primaryGame: {
    backgroundColor: t.color.primary,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
  },
  secondary: {
    backgroundColor: t.color.surface,
    borderColor: t.color.border,
    borderWidth: t.size.cardBorder,
  },
  // contorno marinho de 2 (Voltar ao mapa, na folha de sair do baú)
  outline: {
    backgroundColor: 'transparent',
    borderColor: t.color.text,
    borderWidth: t.size.alternativeBorder,
    minHeight: t.touchTarget,
  },
  ghost: { backgroundColor: 'transparent' },
  game: {
    backgroundColor: t.color.accent,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.pill,
    boxShadow: t.shadow.game,
  },
  claim: {
    backgroundColor: t.color.ranking,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
  },
  tall: { minHeight: t.size.tallButton },
  // roxo do protótipo Plano (Quero o Premium): branco a 4,92
  celebration: { backgroundColor: t.color.celebration, minHeight: t.size.planButton },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
}));
