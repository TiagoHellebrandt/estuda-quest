import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import type { ReactNode } from 'react';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  type Metrics,
} from 'react-native-safe-area-context';

import { ServicesProvider, type Services } from '@/lib/services';
import { ThemeProvider } from '@/theme';

// Sem medidas do aparelho (no Jest, por exemplo), a área segura começa zerada.
const FALLBACK_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Todos os providers do app, na ordem. O AppRoot e os testes de tela usam os mesmos. */
export function Providers({ services, children }: { services: Services; children: ReactNode }) {
  const { queryClient, ...persistOptions } = services.queryPersist;
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? FALLBACK_METRICS}>
      <ThemeProvider>
        <ServicesProvider value={services}>
          <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
            {children}
          </PersistQueryClientProvider>
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
