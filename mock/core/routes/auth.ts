import { LoginRequest, RefreshRequest } from '@/domain/schemas';

import type { MockUser } from '../db';
import type { MockCore } from '../index';
import { fail, invalid, ok, type MockResult } from './result';

const ACCESS_TTL_MS = 60 * 60 * 1000; // 1 h

function issueTokens(core: MockCore, user: MockUser) {
  const accessToken = `at_${core.rng.uuid()}`;
  const refreshToken = `rt_${core.rng.uuid()}`;
  const expiresAt = core.clock.now() + ACCESS_TTL_MS;
  core.db.accessTokens.set(accessToken, { userId: user.id, expiresAt });
  core.db.refreshTokens.set(refreshToken, user.id);
  return {
    accessToken,
    accessTokenExpiresAt: new Date(expiresAt).toISOString(),
    refreshToken,
  };
}

export const publicUser = (user: MockUser) => ({
  id: user.id,
  displayName: user.displayName,
  avatar: user.avatar,
  plan: user.plan,
});

export function login(core: MockCore, raw: unknown): MockResult {
  const parsed = LoginRequest.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error);
  const user = core.db.findUserByEmail(parsed.data.email);
  if (!user || user.password !== parsed.data.password) {
    return fail(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos');
  }
  return ok({ ...issueTokens(core, user), user: publicUser(user) });
}

/** Refresh rotativo: cada renovação devolve um par novo e invalida o anterior. */
export function refresh(core: MockCore, raw: unknown): MockResult {
  const parsed = RefreshRequest.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error);
  const userId = core.db.refreshTokens.get(parsed.data.refreshToken);
  const user = userId ? core.db.findUser(userId) : undefined;
  if (!user) return fail(401, 'REFRESH_INVALID', 'Sessão expirada, entre de novo');
  core.db.refreshTokens.delete(parsed.data.refreshToken);
  return ok(issueTokens(core, user));
}

export function logout(core: MockCore, raw: unknown): MockResult {
  const parsed = RefreshRequest.safeParse(raw);
  if (parsed.success) core.db.refreshTokens.delete(parsed.data.refreshToken);
  return { status: 204 };
}

/** Devolve o aluno do token ou o 401 do contrato. */
export function authenticate(core: MockCore, authorization: string | null): MockUser | MockResult {
  const token = authorization?.replace(/^Bearer /, '') ?? '';
  const session = core.db.accessTokens.get(token);
  if (!session || session.expiresAt <= core.clock.now()) {
    return fail(401, 'TOKEN_EXPIRED', 'Sessão expirada');
  }
  return core.db.findUser(session.userId) ?? fail(401, 'TOKEN_EXPIRED', 'Sessão expirada');
}
