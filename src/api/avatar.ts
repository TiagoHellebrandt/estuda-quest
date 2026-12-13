import { User, type Avatar } from '@/domain/schemas';

import type { HttpClient } from './httpClient';

/** PUT /me/avatar: o servidor confere a roupa (422 se bloqueada) e devolve o aluno. */
export const putAvatar = (http: HttpClient, avatar: Avatar): Promise<User> =>
  http.request({ method: 'PUT', path: '/me/avatar', body: avatar, schema: User });
