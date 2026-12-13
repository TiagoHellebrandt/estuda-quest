import { Flags, MeResponse } from '@/domain/schemas';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createSessionStore } from '@/store/session';

import { API_URL, getMock, resetMock } from '../../mock/msw';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { createAuth, REFRESH_TOKEN_KEY } from './auth';
import { createHttpClient } from './httpClient';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

function setup() {
  const refreshCalls: string[] = [];
  const fetchFn = (url: string, init?: RequestInit) => {
    if (url.endsWith('/auth/refresh')) refreshCalls.push(url);
    return fetch(url, init);
  };
  const session = createSessionStore();
  const secure = createMemorySecureStorage();
  const onSessionExpired = jest.fn();
  const reporter = { report: jest.fn() };
  const auth = createAuth({ secure, session, onSessionExpired });
  const http = createHttpClient({
    baseUrl: API_URL,
    fetch: fetchFn,
    reporter,
    getAccessToken: () => session.getState().accessToken,
    refreshSession: auth.refreshSession,
  });
  auth.attach(http);
  return { http, auth, session, secure, refreshCalls, onSessionExpired };
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('sessão', () => {
  it('login guarda o access token só em memória e o refresh no SecureStore', async () => {
    const { auth, session, secure } = setup();
    await auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const state = session.getState();
    expect(state.status).toBe('signedIn');
    expect(state.accessToken).toMatch(/^at_/);
    expect(JSON.stringify(state)).not.toContain('rt_');
    expect(await secure.get(REFRESH_TOKEN_KEY)).toMatch(/^rt_/);
  });

  it('duas chamadas com 401 renovam uma vez só e repetem as duas', async () => {
    const { http, auth, session, refreshCalls } = setup();
    await auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const before = session.getState().accessToken;
    getMock().clock.advance(61 * 60 * 1000); // o access token de 1 h venceu
    const [me, flags] = await Promise.all([
      http.request({ method: 'GET', path: '/me', schema: MeResponse }),
      http.request({ method: 'GET', path: '/flags', schema: Flags }),
    ]);
    expect(MeResponse.safeParse(me).success).toBe(true);
    expect(flags).toEqual({ gamification: true });
    expect(refreshCalls).toHaveLength(1);
    expect(session.getState().accessToken).not.toBe(before);
  });

  it('refresh falho limpa a sessão, apaga o refresh e avisa o app', async () => {
    const { http, auth, session, secure, onSessionExpired } = setup();
    await auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    getMock().clock.advance(61 * 60 * 1000);
    getMock().db.refreshTokens.clear(); // o servidor não reconhece mais o refresh
    await expect(
      http.request({ method: 'GET', path: '/me', schema: MeResponse }),
    ).rejects.toMatchObject({
      code: 'SESSION_EXPIRED',
    });
    expect(session.getState()).toMatchObject({ status: 'signedOut', accessToken: null });
    expect(await secure.get(REFRESH_TOKEN_KEY)).toBeNull();
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  it('ao abrir o app, restaura a sessão pelo refresh salvo', async () => {
    const first = setup();
    await first.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const saved = await first.secure.get(REFRESH_TOKEN_KEY);
    const second = setup();
    await second.secure.set(REFRESH_TOKEN_KEY, saved!);
    await expect(second.auth.restore()).resolves.toBe(true);
    expect(second.session.getState().status).toBe('signedIn');
  });

  it('sem refresh salvo, abre deslogado', async () => {
    const { auth, session } = setup();
    await expect(auth.restore()).resolves.toBe(false);
    expect(session.getState().status).toBe('signedOut');
  });

  it('logout apaga o refresh e a sessão', async () => {
    const { auth, session, secure } = setup();
    await auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await auth.logout();
    expect(session.getState().status).toBe('signedOut');
    expect(await secure.get(REFRESH_TOKEN_KEY)).toBeNull();
  });
});
