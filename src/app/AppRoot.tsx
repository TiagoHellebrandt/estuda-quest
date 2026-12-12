import { NavigationContainer } from '@react-navigation/native';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  type Metrics,
} from 'react-native-safe-area-context';

import { ServicesProvider, type Services } from '@/lib/services';
import { ThemeProvider } from '@/theme';

import { OfflineGate } from './OfflineGate';
import { RootNavigator } from './RootNavigator';

// Sem medidas do aparelho (no Jest, por exemplo), a área segura começa zerada.
const FALLBACK_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Providers e navegação. Recebe os serviços prontos: o App passa os reais, o teste os de teste. */
export function AppRoot({ services }: { services: Services }) {
  useEffect(() => {
    services.auth.restore().catch((error: unknown) => {
      services.reporter.report(error, { where: 'restore' });
      services.session.getState().signOut();
    });
  }, [services]);

  // Fila: reidrata do disco e envia ao abrir, ao voltar para a frente e quando a rede volta.
  useEffect(() => {
    const flush = () => void services.sender.flush();
    void services.queue.persist.rehydrate()?.then(flush);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') flush();
    });
    const unsubscribe = services.network.subscribe((online) => {
      if (online) flush();
    });
    return () => {
      appState.remove();
      unsubscribe();
    };
  }, [services]);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? FALLBACK_METRICS}>
      <ThemeProvider>
        <ServicesProvider value={services}>
          <OfflineGate>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </OfflineGate>
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
