import { Flags } from '@/domain/schemas';

import type { HttpClient } from './httpClient';

/** Chave da flag no TanStack; ela vai para o disco, porque vale o último valor salvo. */
export const flagsKey = ['flags'] as const;

export function fetchFlags(http: HttpClient): Promise<Flags> {
  return http.request({ method: 'GET', path: '/flags', schema: Flags });
}
