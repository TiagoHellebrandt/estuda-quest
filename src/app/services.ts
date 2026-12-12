import { createAuth } from '@/api/auth';
import { API_URL } from '@/api/config';
import { createHttpClient, type FetchFn } from '@/api/httpClient';
import type { Reporter } from '@/lib/reporter';
import type { Services } from '@/lib/services';
import type { SecureStorage } from '@/lib/secureStorage';
import { createSessionStore } from '@/store/session';

export type { Services };

export type ServiceDeps = {
  fetch: FetchFn;
  secure: SecureStorage;
  reporter: Reporter;
  baseUrl?: string;
};

export function createServices(deps: ServiceDeps): Services {
  const session = createSessionStore();
  const auth = createAuth({
    secure: deps.secure,
    session,
    onSessionExpired: () => undefined, // a navegação segue o status da sessão
  });
  const http = createHttpClient({
    baseUrl: deps.baseUrl ?? API_URL,
    fetch: deps.fetch,
    reporter: deps.reporter,
    getAccessToken: () => session.getState().accessToken,
    refreshSession: auth.refreshSession,
  });
  auth.attach(http);
  return { http, auth, session, reporter: deps.reporter };
}
