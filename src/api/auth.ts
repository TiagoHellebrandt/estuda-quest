import { z } from 'zod';

import { LoginResponse, Tokens, type User } from '@/domain/schemas';
import type { SecureStorage } from '@/lib/secureStorage';
import type { SessionStore } from '@/store/session';

import { ApiError, type HttpClient } from './httpClient';

export const REFRESH_TOKEN_KEY = 'estudaquest.refreshToken';

/** Várias chamadas com 401 ao mesmo tempo esperam a mesma renovação. */
export function createRefreshOnce() {
  let refreshing: Promise<boolean> | null = null;
  return (doRefresh: () => Promise<boolean>): Promise<boolean> => {
    refreshing ??= doRefresh().finally(() => {
      refreshing = null;
    });
    return refreshing;
  };
}

export type AuthDeps = {
  secure: SecureStorage;
  session: SessionStore;
  onSessionExpired: () => void; // o app vai para o login; a fila continua salva
};

export function createAuth({ secure, session, onSessionExpired }: AuthDeps) {
  let http: HttpClient | null = null;
  const once = createRefreshOnce();

  const client = () => {
    if (!http) throw new Error('createAuth: chame attach(http) antes de usar');
    return http;
  };

  async function expire() {
    await secure.remove(REFRESH_TOKEN_KEY);
    session.getState().signOut('expired');
    onSessionExpired();
  }

  /** true = renovou; false = o servidor recusou o refresh. Rede caída sobe como erro. */
  async function doRefresh(): Promise<boolean> {
    const refreshToken = await secure.get(REFRESH_TOKEN_KEY);
    if (!refreshToken) return false;
    try {
      const tokens = await client().request({
        method: 'POST',
        path: '/auth/refresh',
        body: { refreshToken },
        schema: Tokens,
        auth: false,
      });
      await secure.set(REFRESH_TOKEN_KEY, tokens.refreshToken);
      session.getState().setAccessToken(tokens.accessToken);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return false;
      throw error;
    }
  }

  const refreshSession = () =>
    once(async () => {
      const renewed = await doRefresh();
      if (!renewed) await expire();
      return renewed;
    });

  return {
    attach: (httpClient: HttpClient) => {
      http = httpClient;
    },
    refreshSession,

    async login(email: string, password: string): Promise<User> {
      const result = await client().request({
        method: 'POST',
        path: '/auth/login',
        body: { email, password },
        schema: LoginResponse,
        auth: false,
      });
      await secure.set(REFRESH_TOKEN_KEY, result.refreshToken);
      session.getState().signIn(result.accessToken, result.user);
      return result.user;
    },

    /** Ao abrir o app: com refresh salvo, renova; sem ele, abre deslogado. */
    async restore(): Promise<boolean> {
      if (!(await secure.get(REFRESH_TOKEN_KEY))) {
        session.getState().signOut();
        return false;
      }
      let renewed: boolean;
      try {
        renewed = await once(doRefresh);
      } catch (error) {
        // Sem rede ao abrir: a sessão salva continua valendo; quem decide é o servidor, depois
        if (error instanceof ApiError && error.code === 'NETWORK_ERROR') {
          session.getState().resumeOffline();
          return true;
        }
        throw error;
      }
      if (!renewed) {
        await secure.remove(REFRESH_TOKEN_KEY);
        session.getState().signOut();
      }
      return renewed;
    },

    async logout(): Promise<void> {
      const refreshToken = await secure.get(REFRESH_TOKEN_KEY);
      if (refreshToken) {
        await client()
          .request({
            method: 'POST',
            path: '/auth/logout',
            body: { refreshToken },
            schema: z.undefined(),
            auth: false,
          })
          .catch(() => undefined); // sair funciona mesmo sem rede
      }
      await secure.remove(REFRESH_TOKEN_KEY);
      session.getState().signOut();
    },
  };
}

export type Auth = ReturnType<typeof createAuth>;
