import { createAuth } from '@/api/auth';
import { API_URL } from '@/api/config';
import { createHttpClient, type FetchFn } from '@/api/httpClient';
import { systemClock, systemTimer, type Clock, type SetTimer } from '@/lib/clock';
import type { Network } from '@/lib/network';
import { createQueryClient, createQueryPersistOptions } from '@/lib/queryPersistence';
import type { Reporter } from '@/lib/reporter';
import type { SecureStorage } from '@/lib/secureStorage';
import type { Services } from '@/lib/services';
import type { KeyValueStorage } from '@/lib/storage';
import { createQueueStore } from '@/store/queue';
import { createQueueSender } from '@/store/queueSender';
import { createSessionStore } from '@/store/session';

export type { Services };

export type ServiceDeps = {
  fetch: FetchFn;
  secure: SecureStorage;
  storage: KeyValueStorage;
  network: Network;
  reporter: Reporter;
  clock?: Clock;
  setTimer?: SetTimer;
  baseUrl?: string;
  queryRetry?: number;
  persistThrottleMs?: number;
};

/** Raiz de composição: monta os serviços reais ou os de teste, a partir das portas. */
export function createServices(deps: ServiceDeps): Services {
  const clock = deps.clock ?? systemClock;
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
  const queue = createQueueStore(deps.storage);
  const sender = createQueueSender({
    queue,
    http,
    clock,
    reporter: deps.reporter,
    setTimer: deps.setTimer ?? systemTimer,
  });
  const queryClient = createQueryClient({ retry: deps.queryRetry });
  const queryPersist = createQueryPersistOptions(queryClient, deps.storage, deps.persistThrottleMs);
  return {
    http,
    auth,
    session,
    queue,
    sender,
    network: deps.network,
    clock,
    reporter: deps.reporter,
    queryClient,
    queryPersist,
  };
}
