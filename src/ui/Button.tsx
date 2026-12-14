import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { ColorToken, TypographyToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { GameIcon } from './GameIcon';
import type { GameIconName } from './gameIcons';
import type { IconName } from './icons';
import { Text } from './Text';

export type ButtonVariant =
  | 'primary'
  | 'primaryGame'
  | 'primaryShadow'
  | 'secondary'
  | 'outline'
  | 'destructive'
  | 'ghost'
  | 'game'
  | 'claim'
  | 'celebration'
  | 'hint'
  | 'hintSoft'
  | 'stop'
  | 'levelUp'
  | 'streak'
  | 'outlineOnDark'
  | 'link'
  | 'linkSmall'
  | 'onSky'
  | 'result'
  | 'outlineLight'
  | 'formOutline'
  | 'follow'
  | 'following'
  | 'example'
  | 'followGame'
  | 'followingGame';

export type ButtonProps = {
  label: string;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
  /** Ícone de traço dos protótipos (GameIcon), no lugar do Ionicons. */
  gameIcon?: GameIconName;
  /** O botão de 52 dos protótipos do jogo. */
  tall?: boolean;
  /**
   * Altura desenhada menor que 48 dp (os links do protótipo Entrar): o toque chega a 48 dp pela
   * folga (hitSlop), sem mudar o desenho.
   */
  hitHeight?: number;
};

const TEXT_COLOR: Record<ButtonVariant, ColorToken> = {
  primary: 'onPrimary',
  primaryGame: 'onPrimary',
  primaryShadow: 'onPrimary',
  secondary: 'text',
  outline: 'text',
  destructive: 'onAnswer',
  ghost: 'link',
  game: 'text',
  claim: 'text',
  celebration: 'onCelebration',
  hint: 'text',
  hintSoft: 'text',
  stop: 'text',
  levelUp: 'text',
  streak: 'onWarning',
  outlineOnDark: 'onDark',
  link: 'link',
  linkSmall: 'link',
  onSky: 'text',
  result: 'text',
  outlineLight: 'onCelebration',
  formOutline: 'text',
  follow: 'onPrimary',
  following: 'text',
  example: 'text',
  followGame: 'onPrimary',
  followingGame: 'text',
};

// Os botões da dica usam o texto do protótipo (15 e 14 em negrito), não o de 16.
const LABEL: Partial<Record<ButtonVariant, TypographyToken>> = {
  hint: 'rowTitle',
  hintSoft: 'label',
  stop: 'label',
  levelUp: 'levelUpButton',
  streak: 'levelUpButton',
  outlineOnDark: 'rowTitle',
  link: 'rowTitle',
  linkSmall: 'fineBold',
  onSky: 'rowTitle',
  // os botões do resultado do bloco (17/900 e 15/700)
  result: 'resultButton',
  outlineLight: 'priceNote',
  formOutline: 'leadStrong',
  // a linha de aluno (.fol, 14/700), os exemplos da busca (13/600) e o Seguir do perfil (17/800)
  follow: 'label',
  following: 'label',
  example: 'fineSemi',
  followGame: 'levelUpButton',
  followingGame: 'levelUpButton',
};

// Os links sublinhados do protótipo Entrar (.bl).
const UNDERLINED: ReadonlySet<ButtonVariant> = new Set(['link', 'linkSmall']);

export function Button({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  gameIcon,
  tall = false,
  hitHeight,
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
      hitSlop={hitHeight === undefined ? undefined : (theme.touchTarget - hitHeight) / 2}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        tall && styles.tall,
        hitHeight !== undefined && { minHeight: hitHeight },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.content}>
        {icon ? (
          <Ionicons name={icon} size={20} color={theme.color[textColor]} accessible={false} />
        ) : null}
        {gameIcon ? <GameIcon name={gameIcon} size={20} color={textColor} /> : null}
        <Text
          variant={LABEL[variant] ?? (tall ? 'itemTitle' : 'bodyStrong')}
          color={textColor}
          style={[styles.label, UNDERLINED.has(variant) && styles.underline]}
        >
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
  label: { flexShrink: 1, textAlign: 'center' },
  underline: { textDecorationLine: 'underline' },
  primary: { backgroundColor: t.color.primary },
  // "Abrir o primeiro baú" (PerfilNovo.dc.html): o azul com contorno e sombra dura do jogo
  // "bp tap gm" do protótipo: o border:0 do .bp vem depois do .gm e vence; fica só a sombra dura
  primaryGame: {
    backgroundColor: t.color.primary,
    boxShadow: t.shadow.game,
  },
  // azul com sombra dura e sem contorno (RankingNovo: o .bp vem depois do .gm e zera a borda)
  primaryShadow: { backgroundColor: t.color.primary, boxShadow: t.shadow.game },
  secondary: {
    backgroundColor: t.color.surface,
    borderColor: t.color.border,
    borderWidth: t.size.cardBorder,
  },
  destructive: { backgroundColor: t.color.danger },
  // contorno marinho de 2 (Voltar ao mapa, na folha de sair do baú)
  outline: {
    backgroundColor: 'transparent',
    borderColor: t.color.text,
    borderWidth: t.size.alternativeBorder,
    minHeight: t.touchTarget,
  },
  // o .bs dos formulários (RecuperarSenha): fundo branco, contorno marinho de 2, texto de 15
  formOutline: {
    minHeight: t.touchTarget,
    backgroundColor: t.color.surface,
    borderColor: t.color.text,
    borderWidth: t.size.fieldBorder,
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
  // "Entender o erro com a IA" (PerguntaErrou): roxo suave com o contorno e a sombra dura do jogo
  hint: {
    backgroundColor: t.color.hint,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
    minHeight: t.touchTarget,
    paddingHorizontal: t.space[12],
  },
  // "Ver o Premium" (PerguntaSemDicas): roxo suave sem contorno; 44 no protótipo, 48 pelo toque
  hintSoft: { backgroundColor: t.color.hint, minHeight: t.touchTarget },
  // "Parar" (PerguntaDica): branco com contorno ardósia de 1; 44 no protótipo, 48 pelo toque
  stop: {
    backgroundColor: t.color.surface,
    borderColor: t.color.textSecondary,
    borderWidth: t.size.cardBorder,
    minHeight: t.touchTarget,
    paddingHorizontal: t.size.stopPaddingH,
  },
  // "Vestir agora" (SubiuNivel.dc.html): lima de 54 com o contorno e a sombra dura do jogo
  levelUp: {
    backgroundColor: t.color.xp,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
    minHeight: t.size.levelUpButton,
  },
  // "Começar um novo streak hoje" (StreakPerdido.dc.html): laranja do streak com contorno de jogo
  streak: {
    backgroundColor: t.color.streak,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
    minHeight: t.size.levelUpButton,
  },
  // "Voltar às missões" (SubiuNivel.dc.html): contorno branco de 2 sobre o marinho
  outlineOnDark: {
    backgroundColor: 'transparent',
    borderColor: t.color.darkBorder,
    borderWidth: t.size.alternativeBorder,
    minHeight: t.touchTarget,
  },
  // links sublinhados do Entrar (.bl): com hitHeight, o desenho do protótipo e o toque de 48
  link: {
    backgroundColor: 'transparent',
    minHeight: t.touchTarget,
    paddingHorizontal: t.space[4] + t.space[4] / 2,
  },
  linkSmall: {
    backgroundColor: 'transparent',
    minHeight: t.touchTarget,
    paddingHorizontal: t.space[4] + t.space[4] / 2,
  },
  // "Pular" sobre o céu das Boas-vindas: pílula branca a 85%; 44 no protótipo, 48 pelo toque
  onSky: {
    backgroundColor: t.welcome.onSky,
    borderRadius: t.radius.pill,
    minHeight: t.touchTarget,
    paddingHorizontal: t.space[16],
  },
  // lima do resultado do bloco (Voltar ao mapa), com contorno e sombra dura
  result: {
    backgroundColor: t.color.resultAccent,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
    minHeight: t.size.resultButton,
  },
  // contorno branco sobre o roxo (Voltar à trilha, Ver ranking): 4,92
  outlineLight: {
    backgroundColor: 'transparent',
    borderColor: t.color.onCelebration,
    borderWidth: t.size.sealBorder,
  },
  // Seguir e Seguindo da linha de aluno (Pesquisar.dc.html, .fol): pílula com contorno de 2;
  // 40 no protótipo, 48 pelo toque com hitHeight
  follow: {
    minWidth: t.size.followMinWidth,
    borderRadius: t.radius.pill,
    paddingHorizontal: t.space[12] + t.space[4] / 2,
    backgroundColor: t.color.primary,
    borderColor: t.color.primary,
    borderWidth: t.size.fieldBorder,
  },
  following: {
    minWidth: t.size.followMinWidth,
    borderRadius: t.radius.pill,
    paddingHorizontal: t.space[12] + t.space[4] / 2,
    backgroundColor: t.color.surface,
    borderColor: t.color.text,
    borderWidth: t.size.fieldBorder,
  },
  // os exemplos da busca (bia, @enzo, xyz): pílula branca com contorno de 1; 36 no protótipo
  example: {
    borderRadius: t.radius.pill,
    paddingHorizontal: t.space[12],
    backgroundColor: t.color.surface,
    borderColor: t.color.border,
    borderWidth: t.size.cardBorder,
  },
  // Seguir do perfil de outro aluno (PerfilAluno.dc.html): 52, raio 14, contorno e sombra dura
  followGame: {
    alignSelf: 'stretch',
    minHeight: t.size.tallButton,
    borderRadius: t.radius.alternative,
    backgroundColor: t.color.primary,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
  },
  followingGame: {
    alignSelf: 'stretch',
    minHeight: t.size.tallButton,
    borderRadius: t.radius.alternative,
    backgroundColor: t.color.surface,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
}));
