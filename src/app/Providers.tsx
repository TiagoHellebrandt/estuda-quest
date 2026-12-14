import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import type { ReactNode } from 'react';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  type Metrics,
} from 'react-native-safe-area-context';
import { useStore } from 'zustand';

import { ServicesProvider, type Services } from '@/lib/services';
import { ThemeProvider } from '@/theme';
import { ReduceMotionPreference } from '@/ui';

// Sem medidas do aparelho (no Jest, por exemplo), a área segura começa zerada.
const FALLBACK_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Liga a chave "Reduzir movimento" das Configurações aos componentes animados. */
function Motion({ services, children }: { services: Services; children: ReactNode }) {
  const reduce = useStore(services.settings, (s) => s.values.reduceMotion);
  return <ReduceMotionPreference value={reduce}>{children}</ReduceMotionPreference>;
}

/** Todos os providers do app, na ordem. O AppRoot e os testes de tela usam os mesmos. */
export function Providers({ services, children }: { services: Services; children: ReactNode }) {
  const { queryClient, ...persistOptions } = services.queryPersist;
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? FALLBACK_METRICS}>
      <ThemeProvider>
        <ServicesProvider value={services}>
          <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
            <Motion services={services}>{children}</Motion>
          </PersistQueryClientProvider>
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
