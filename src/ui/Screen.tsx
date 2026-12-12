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
          contentContainerStyle={styles.scrollContent}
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
  content: { paddingHorizontal: t.size.screenMargin, gap: t.size.cardGap },
  scrollContent: {
    paddingHorizontal: t.size.screenMargin,
    paddingVertical: t.space[16],
    gap: t.size.cardGap,
  },
}));
