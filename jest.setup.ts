import { server } from './mock/server';

// Toda requisição sem handler falha o teste: nada sai para a rede de verdade.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
