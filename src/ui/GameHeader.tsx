import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { AnimatedNumber } from './AnimatedNumber';
import { Flame } from './Flame';
import { GameIcon } from './GameIcon';
import type { GameIconName } from './gameIcons';
import { Text } from './Text';

type HeaderButton = { accessibilityLabel: string; onPress: () => void };

export type GameHeaderProps = {
  title: string;
  /** 'screen': título grande (Ranking, Conquistas); 'label': o pequeno do Mapa e das Missões. */
  titleStyle?: 'screen' | 'label';
  /** 'dark': fundo marinho e título branco, como no topo do Plano. */
  tone?: 'light' | 'dark';
  onTitleLongPress?: () => void;
  back?: HeaderButton;
  /** Guarda o lugar da seta, para o título alinhar como no Ranking. */
  spacer?: boolean;
  bell?: HeaderButton;
  search?: HeaderButton;
  /** A engrenagem das Notificações. */
  settings?: HeaderButton;
  /** Dias de streak do servidor; sem valor (ainda carregando), o selo não aparece. */
  streak?: { days: number; accessibilityLabel: string };
  points?: { value: number; accessibilityLabel: (formatted: string) => string };
  /** Algo da própria tela na ponta direita (ex.: o personagem do Criar conta). */
  trailing?: ReactNode;
};

/** Cabeçalho das telas do jogo: seta ou título, sino, lupa e os selos de streak e de pontos. */
export function GameHeader({
  title,
  titleStyle = 'screen',
  tone = 'light',
  onTitleLongPress,
  back,
  spacer = false,
  bell,
  search,
  settings,
  streak,
  points,
  trailing,
}: GameHeaderProps) {
  const styles = useStyles();
  return (
    <View
      style={[
        styles.bar,
        titleStyle === 'label' ? styles.tight : styles.loose,
        tone === 'dark' && styles.dark,
      ]}
    >
      {back ? <SquareButton icon="back" {...back} /> : null}
      {spacer && !back ? <View style={styles.spacer} /> : null}
      <Text
        variant={titleStyle === 'label' ? 'headerLabel' : 'headerTitle'}
        accessibilityRole="header"
        color={tone === 'dark' ? 'onDark' : 'text'}
        onLongPress={onTitleLongPress}
        style={styles.title}
      >
        {title}
      </Text>
      {bell ? <SquareButton icon="bell" {...bell} /> : null}
      {search ? <SquareButton icon="search" {...search} /> : null}
      {settings ? <SquareButton icon="settings" {...settings} /> : null}
      {streak ? (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={streak.accessibilityLabel}
          style={[styles.seal, styles.streak]}
        >
          <Flame />
          <Text variant="counter">{streak.days}</Text>
        </View>
      ) : null}
      {points ? (
        <View style={[styles.seal, styles.points]}>
          <View style={styles.diamond} />
          <AnimatedNumber
            value={points.value}
            variant="counter"
            accessibilityLabel={points.accessibilityLabel}
          />
        </View>
      ) : null}
      {trailing}
    </View>
  );
}

const ICON_SIZE: Partial<Record<GameIconName, number>> = {
  bell: 20,
  back: 22,
  search: 22,
  settings: 22,
};

function SquareButton({
  icon,
  accessibilityLabel,
  onPress,
}: HeaderButton & { icon: GameIconName }) {
  const styles = useStyles();
  const theme = useTheme();
  const small = icon === 'bell';
  const side =
    (small ? theme.size.bellButton : theme.size.headerButton) + 2 * theme.size.cardBorder;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      // o desenho é o do protótipo (40 ou 44); o toque chega a 48 dp pela folga
      hitSlop={(theme.touchTarget - side) / 2}
      style={[styles.button, small ? styles.bell : styles.square]}
    >
      <GameIcon name={icon} size={ICON_SIZE[icon]} strokeWidth={2.1} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  bar: {
    minHeight: t.size.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.size.headerMargin,
  },
  dark: { backgroundColor: t.color.dark },
  tight: { gap: t.space[8] },
  loose: { gap: t.size.headerGap },
  title: { flex: 1, minWidth: 0 },
  spacer: { width: t.size.headerButton },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.button,
    backgroundColor: t.color.surface,
    borderWidth: t.size.cardBorder,
    borderColor: t.color.divider,
  },
  // no protótipo o contorno de 1 soma por fora dos 44 e dos 40
  square: {
    minWidth: t.size.headerButton + 2 * t.size.cardBorder,
    minHeight: t.size.headerButton + 2 * t.size.cardBorder,
  },
  bell: {
    minWidth: t.size.bellButton + 2 * t.size.cardBorder,
    minHeight: t.size.bellButton + 2 * t.size.cardBorder,
  },
  seal: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  streak: {
    gap: t.size.sealGap,
    backgroundColor: t.color.streak,
    paddingVertical: t.space[4],
    paddingLeft: t.size.sealInset,
    paddingRight: t.size.sealPadding,
  },
  points: {
    gap: t.size.pointsGap,
    backgroundColor: t.color.points,
    paddingVertical: t.size.pointsPaddingV,
    paddingHorizontal: t.size.pointsPaddingH,
  },
  diamond: {
    width: t.size.diamond,
    height: t.size.diamond,
    backgroundColor: t.color.text,
    transform: [{ rotate: '45deg' }],
  },
}));
