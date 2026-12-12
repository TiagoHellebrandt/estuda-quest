import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createServices, type Services } from '../src/app/services';
import { createManualNetwork, type ManualNetwork } from '../src/lib/network';
import { createMemorySecureStorage, type SecureStorage } from '../src/lib/secureStorage';
import { ServicesProvider } from '../src/lib/services';
import { createMemoryStorage } from '../src/lib/storage';
import { ThemeProvider } from '../src/theme';

// Utilitários de teste de tela: serviços com portas em memória e o mock do MSW como servidor.

export type TestServices = Services & { network: ManualNetwork };

export function createTestServices(options: { secure?: SecureStorage } = {}): TestServices {
  const network = createManualNetwork(true);
  const services = createServices({
    fetch: (url, init) => fetch(url, init),
    secure: options.secure ?? createMemorySecureStorage(),
    storage: createMemoryStorage(),
    network,
    reporter: { report: jest.fn() },
    setTimer: () => () => undefined,
  });
  return { ...services, network };
}

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function renderWithServices(ui: ReactElement, services: Services = createTestServices()) {
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <ServicesProvider value={services}>{ui}</ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}
