import { MeResponse } from '@/domain/schemas';

import type { HttpClient } from './httpClient';

export const ME_KEY = ['me'] as const;

/** GET /me: aluno, progresso e cota de dicas. A chave e o schema ficam aqui para toda feature. */
export const meQuery = (http: HttpClient) => ({
  queryKey: ME_KEY,
  queryFn: () => http.request({ method: 'GET', path: '/me', schema: MeResponse }),
});
