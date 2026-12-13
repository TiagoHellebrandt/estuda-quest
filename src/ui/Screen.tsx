import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  background?: 'background' | 'question' | 'celebration';
  header?: ReactNode;
  banner?: ReactNode;
  /** 'game': margem de 12 e espaço de 12 entre os blocos, como nas abas do protótipo. */
  density?: 'app' | 'game';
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
  density = 'app',
  testID,
}: ScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const frame = [
    styles.root,
    {
      backgroundColor: theme.color[background],
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    },
  ];
  return (
    <View testID={testID} style={frame}>
      {banner}
      {header}
      {scroll ? (
        <ScrollView
          testID="screen-content"
          style={styles.fill}
          contentContainerStyle={[styles.scrollContent, density === 'game' && styles.game]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View testID="screen-content" style={[styles.fill, styles.content]}>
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
