import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { texts } from '@/content/pt-BR';
import { useOnline } from '@/lib/useOnline';
import { makeStyles, useTheme } from '@/theme';
import { OfflineBanner } from '@/ui';

/** Faixa "Sem internet" por cima de todas as telas, logo abaixo do cabeçalho, enquanto estiver sem rede. */
export function OfflineGate({ children }: { children: ReactNode }) {
  const online = useOnline();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.root}>
      {children}
      {online ? null : (
        <View
          style={[styles.banner, { top: insets.top + theme.size.headerHeight + theme.space[4] }]}
          pointerEvents="none"
        >
          <OfflineBanner visible message={texts.offline.message} />
        </View>
      )}
    </View>
  );
}

// Como no protótipo Offline: logo abaixo do cabeçalho, com a margem dele dos lados.
const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  banner: { position: 'absolute', left: t.size.headerMargin, right: t.size.headerMargin },
}));
