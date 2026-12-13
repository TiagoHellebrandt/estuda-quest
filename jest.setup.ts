import { timeoutManager, type ManagedTimerId } from '@tanstack/react-query';

import { server } from './mock/server';

// O TanStack agenda a coleta de cada consulta sem tela para daqui a uma semana (gcTime). Esse
// timer prendia o processo do Jest depois do último teste, e o CI parava nos 15 minutos.
// Os timers do TanStack não seguram mais o processo (unref); o resto funciona igual.
type NodeTimer = ManagedTimerId & { unref?: () => void };
const unref = (id: ReturnType<typeof setTimeout>): NodeTimer => {
  const timer = id as unknown as NodeTimer;
  timer.unref?.();
  return timer;
};
timeoutManager.setTimeoutProvider<NodeTimer>({
  setTimeout: (callback, delay) => unref(setTimeout(callback, delay)),
  clearTimeout: (id) => clearTimeout(id as unknown as ReturnType<typeof setTimeout>),
  setInterval: (callback, delay) => unref(setInterval(callback, delay)),
  clearInterval: (id) => clearInterval(id as unknown as ReturnType<typeof setInterval>),
});

// Módulos nativos sem implementação no Jest: os mocks oficiais de cada pacote.
jest.mock('@react-native-community/netinfo', () =>
  jest.requireActual('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// O mock automático do jest-expo devolve undefined no randomUUID; o Node gera o uuid v4 de verdade.
jest.mock('expo-crypto', () => ({
  randomUUID: () => jest.requireActual<typeof import('node:crypto')>('node:crypto').randomUUID(),
}));

// Toda requisição sem handler falha o teste: nada sai para a rede de verdade.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
