import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '../theme/makeStyles';
import type { ColorToken } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  background?: 'background' | 'question' | 'celebration';
  header?: ReactNode;
  banner?: ReactNode;
<<<<<<< HEAD
  /** 'game': margem de 12 e espaço de 12 entre os blocos, como nas abas do protótipo. */
  density?: 'app' | 'game';
=======
  /** Cor da área segura de cima, quando o cabeçalho tem fundo próprio (ex.: o marinho do Plano). */
  topInsetColor?: ColorToken;
  /** Recuos do conteúdo quando o protótipo da tela pede outros. */
  contentStyle?: StyleProp<ViewStyle>;
>>>>>>> d331c71 (wip: F13-T11 - previous work)
  testID?: string;
};

// Moldura de toda tela: área segura, fundo pelos tokens, faixa (ex.: Sem internet),
// cabeçalho e conteúdo com a margem lateral do design system.
export function Screen({
  children,
  scroll = false,
  background = 'background',
  header,
  banner,
<<<<<<< HEAD
  density = 'app',
=======
  topInsetColor,
  contentStyle,
>>>>>>> d331c71 (wip: F13-T11 - previous work)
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
      {topInsetColor ? (
        <View style={{ height: insets.top, backgroundColor: theme.color[topInsetColor] }} />
      ) : null}
      {banner}
      {header}
      {scroll ? (
        <ScrollView
          testID="screen-content"
          style={styles.fill}
<<<<<<< HEAD
          contentContainerStyle={[styles.scrollContent, density === 'game' && styles.game]}
=======
          contentContainerStyle={[styles.scrollContent, contentStyle]}
>>>>>>> d331c71 (wip: F13-T11 - previous work)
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
