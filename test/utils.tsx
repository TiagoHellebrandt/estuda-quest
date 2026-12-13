import { render } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';

import { Providers } from '../src/app/Providers';
import { createServices, type Services } from '../src/app/services';
import type { Clock } from '../src/lib/clock';
import { createManualNetwork, type ManualNetwork } from '../src/lib/network';
import { createMemorySecureStorage, type SecureStorage } from '../src/lib/secureStorage';
import { createMemoryStorage, type KeyValueStorage } from '../src/lib/storage';

// Utilitários de teste de tela: serviços com portas em memória e o mock do MSW como servidor.

export type TestServices = Services & { network: ManualNetwork };

export function createTestServices(
  options: { secure?: SecureStorage; storage?: KeyValueStorage; clock?: Clock } = {},
): TestServices {
  const network = createManualNetwork(true);
  const services = createServices({
    fetch: (url, init) => fetch(url, init),
    secure: options.secure ?? createMemorySecureStorage(),
    storage: options.storage ?? createMemoryStorage(),
    network,
    clock: options.clock,
    reporter: { report: jest.fn() },
    setTimer: () => () => undefined,
    queryRetry: 0,
    persistThrottleMs: 0,
  });
  return { ...services, network };
}

export function TestProviders({ services, children }: { services: Services; children: ReactNode }) {
  return <Providers services={services}>{children}</Providers>;
}

export function renderWithServices(ui: ReactElement, services: Services = createTestServices()) {
  return render(<TestProviders services={services}>{ui}</TestProviders>);
}
