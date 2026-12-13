import { server } from './mock/server';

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
