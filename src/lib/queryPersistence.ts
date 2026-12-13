import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import type { KeyValueStorage } from './storage';

export const QUERY_STORAGE_KEY = 'estudaquest.queries';

/**
 * Só estas consultas vão para o disco: o bloco atual e o próximo, para responder sem internet,
 * e a flag da gamificação, que vale o último valor salvo.
 */
const PERSISTED_ROOTS = new Set(['block', 'flags']);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function createQueryClient(options: { retry?: number } = {}): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: options.retry ?? 2, gcTime: WEEK_MS } },
  });
}

export function createQueryPersistOptions(
  queryClient: QueryClient,
  storage: KeyValueStorage,
  throttleMs = 1000,
): Omit<PersistQueryClientOptions, 'queryClient'> & { queryClient: QueryClient } {
  return {
    queryClient,
    persister: createAsyncStoragePersister({
      storage,
      key: QUERY_STORAGE_KEY,
      throttleTime: throttleMs,
    }),
    maxAge: WEEK_MS,
    buster: 'v1', // muda quando o formato salvo mudar
    dehydrateOptions: {
      shouldDehydrateQuery: (query) =>
        query.state.status === 'success' && PERSISTED_ROOTS.has(String(query.queryKey[0])),
    },
  };
}
