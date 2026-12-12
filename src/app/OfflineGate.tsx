import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { texts } from '@/content/pt-BR';
import { useOnline } from '@/lib/useOnline';
import { makeStyles } from '@/theme';
import { OfflineBanner } from '@/ui';

/** Faixa "Sem internet" por cima de todas as telas, enquanto o aparelho estiver sem rede. */
export function OfflineGate({ children }: { children: ReactNode }) {
  const online = useOnline();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  return (
    <View style={styles.root}>
      {children}
      {online ? null : (
        <View style={[styles.banner, { top: insets.top }]} pointerEvents="none">
          <OfflineBanner visible message={texts.offline.message} detail={texts.offline.detail} />
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  root: { flex: 1 },
  banner: { position: 'absolute', left: 0, right: 0 },
}));
