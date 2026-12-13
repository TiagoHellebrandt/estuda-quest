import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '../theme/makeStyles';
import type { ColorToken } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  background?: 'background' | 'question' | 'celebration' | 'field';
  /** Desenho atrás de tudo, até do cabeçalho (ex.: o chão atrás do pergaminho). */
  backdrop?: ReactNode;
  header?: ReactNode;
  banner?: ReactNode;
  /** 'game': margem de 12 e espaço de 12 entre os blocos, como nas abas do protótipo. */
  density?: 'app' | 'game';
  /** Cor da área segura de cima, quando o cabeçalho tem fundo próprio (ex.: o marinho do Plano). */
  topInsetColor?: ColorToken;
  /** Recuos do conteúdo quando o protótipo da tela pede outros. */
  contentStyle?: StyleProp<ViewStyle>;
  /** O cabeçalho flutua sobre o conteúdo, que ocupa a tela toda sem margem (o mapa do dia). */
  overlayHeader?: boolean;
  testID?: string;
};

// Moldura de toda tela: área segura, fundo pelos tokens, faixa (ex.: Sem internet),
// cabeçalho e conteúdo com a margem lateral do design system.
export function Screen({
  children,
  scroll = false,
  background = 'background',
  header,
  backdrop,
  banner,
  density = 'app',
  topInsetColor,
  contentStyle,
  overlayHeader = false,
  testID,
}: ScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const frame = [
    styles.root,
    {
      backgroundColor: theme.color[background],
      paddingTop: topInsetColor ? 0 : insets.top,
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    },
  ];
  return (
    <View testID={testID} style={frame}>
      {backdrop}
      {topInsetColor ? (
        <View style={{ height: insets.top, backgroundColor: theme.color[topInsetColor] }} />
      ) : null}
      {banner}
      {overlayHeader ? null : header}
      {overlayHeader ? (
        <View style={styles.fill}>
          <View testID="screen-content" style={styles.fill}>
            {children}
          </View>
          <View style={styles.overlay} pointerEvents="box-none">
            {header}
          </View>
        </View>
      ) : scroll ? (
        <ScrollView
          testID="screen-content"
          style={styles.fill}
          contentContainerStyle={[
            styles.scrollContent,
            density === 'game' && styles.game,
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View testID="screen-content" style={[styles.fill, styles.content, contentStyle]}>
          {children}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  fill: { flex: 1 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0 },
  // embaixo, a folga do protótipo (24): o botão do Mapa sobe 22 da barra de abas sobre a tela
  content: {
    paddingHorizontal: t.size.screenMargin,
    paddingBottom: t.space[24],
    gap: t.size.cardGap,
  },
  scrollContent: {
    paddingHorizontal: t.size.screenMargin,
    paddingTop: t.space[16],
    paddingBottom: t.space[24],
    gap: t.size.cardGap,
  },
  game: { paddingHorizontal: t.size.headerMargin, paddingTop: t.space[4], gap: t.space[12] },
}));
