import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

// Cores cheias permitidas no cartão de jogo (pontos, streak, missões, conquistas e ranking).
export type GameTone = 'points' | 'streak' | 'achievement' | 'ranking' | 'celebration' | 'surface';

type Base = {
  children: ReactNode;
  /** 'panel': o cartão branco arredondado das telas do jogo. */
  variant?: 'app' | 'game' | 'panel' | 'form';
  tone?: GameTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

// Com onPress, o label passa a ser obrigatório.
export type CardProps =
  | (Base & { onPress?: undefined; accessibilityLabel?: string })
  | (Base & { onPress: () => void; accessibilityLabel: string; accessibilityHint?: string });

export function Card(props: CardProps) {
  const { children, variant = 'app', tone = 'surface', style, testID } = props;
  const styles = useStyles();
  const theme = useTheme();
  const look = [
    styles[variant],
    variant === 'game' && { backgroundColor: theme.color[tone] },
    style,
  ];
  if (props.onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={props.accessibilityLabel}
        accessibilityHint={props.accessibilityHint}
        onPress={props.onPress}
        style={({ pressed }) => [styles.touchable, look, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View testID={testID} accessibilityLabel={props.accessibilityLabel} style={look}>
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  app: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.card,
    boxShadow: t.shadow.card,
    padding: t.space[16],
  },
  game: {
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.gameStrong,
    padding: t.space[16],
  },
  panel: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
    paddingHorizontal: t.space[16],
    paddingVertical: t.size.panelPaddingV,
  },
  // o .card dos formulários nos protótipos (CriarConta, RecuperarSenha)
  form: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.formCard,
    boxShadow: t.shadow.card,
    paddingVertical: t.size.formCardPaddingV,
    paddingHorizontal: t.space[16],
  },
  touchable: { minHeight: t.touchTarget },
  pressed: { opacity: 0.9 },
}));
