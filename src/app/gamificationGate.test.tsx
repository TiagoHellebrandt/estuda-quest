import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';

import { QUERY_STORAGE_KEY } from '@/lib/queryPersistence';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createMemoryStorage } from '@/lib/storage';

import { API_URL, getMock, resetMock } from '../../mock/msw';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { setDeviceOnline } from '../../mock/offline';
import { server } from '../../mock/server';
import { createTestServices, type TestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const UNAVAILABLE = 'Gamificação indisponível';

async function signIn(services: TestServices) {
  const view = await render(<AppRoot services={services} />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Ir para a tela de entrar' }));
  await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), DEMO_EMAIL);
  await fireEvent.changeText(screen.getByLabelText('Sua senha'), DEMO_PASSWORD);
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar na conta' }));
  return view;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('porta da gamificação (S23)', () => {
  it('flag desligada mostra "indisponível" e esconde o mapa', async () => {
    getMock().flags = { gamification: false };
    await signIn(createTestServices());
    expect(await screen.findByRole('header', { name: UNAVAILABLE })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Mapa de hoje' })).toBeNull();
  });

  it('flag ligada abre o mapa', async () => {
    await signIn(createTestServices());
    expect(await screen.findByRole('header', { name: 'Mapa de hoje' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: UNAVAILABLE })).toBeNull();
  });

  it('sem valor salvo e sem resposta do servidor, começa desligada', async () => {
    server.use(http.get(`${API_URL}/flags`, () => HttpResponse.error()));
    await signIn(createTestServices());
    expect(await screen.findByRole('header', { name: UNAVAILABLE })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Mapa de hoje' })).toBeNull();
  });

  it('"Tentar de novo" busca a flag outra vez', async () => {
    getMock().flags = { gamification: false };
    await signIn(createTestServices());
    await screen.findByRole('header', { name: UNAVAILABLE });
    getMock().flags = { gamification: true };
    await fireEvent.press(screen.getByRole('button', { name: 'Buscar a gamificação de novo' }));
    expect(await screen.findByRole('header', { name: 'Mapa de hoje' })).toBeOnTheScreen();
  });

  it('vale o último valor salvo quando o servidor não responde', async () => {
    const secure = createMemorySecureStorage();
    const storage = createMemoryStorage();
    const first = await signIn(createTestServices({ secure, storage }));
    await screen.findByRole('header', { name: 'Mapa de hoje' });
    await waitFor(async () => expect(await storage.getItem(QUERY_STORAGE_KEY)).toMatch('flags'));
    first.unmount();

    server.use(http.get(`${API_URL}/flags`, () => HttpResponse.error()));
    await render(<AppRoot services={createTestServices({ secure, storage })} />);
    expect(await screen.findByRole('header', { name: 'Mapa de hoje' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: UNAVAILABLE })).toBeNull();
  });
});
