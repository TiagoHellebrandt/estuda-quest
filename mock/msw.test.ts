import {
  AnswerResponse,
  Block,
  ClaimResponse,
  Flags,
  FollowResponse,
  LoginResponse,
  MeResponse,
  MissionsToday,
  PublicProfile,
  RankingResponse,
  Tokens,
  User,
  UsersPage,
} from '@/domain/schemas';

import { DEMO_EMAIL, DEMO_PASSWORD } from './core/db';
import { API_URL, resetMock } from './msw';

const NOW = '2026-12-12T15:00:00.000Z';

async function call(path: string, init: RequestInit & { token?: string } = {}) {
  const { token, ...rest } = init;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  const text = await res.text();
  return { status: res.status, body: text ? (JSON.parse(text) as unknown) : null };
}
const post = (path: string, body: unknown, token?: string) =>
  call(path, { method: 'POST', body: JSON.stringify(body), token });

async function login() {
  const res = await post('/auth/login', { email: DEMO_EMAIL, password: DEMO_PASSWORD });
  return LoginResponse.parse(res.body);
}

beforeEach(() => {
  // sem falhas sorteadas: aqui só o contrato
  resetMock({ seed: 2026, now: Date.parse(NOW), faults: 'off' });
});

describe('rotas do mock respondem dentro do contrato', () => {
  it('POST /auth/login, /auth/refresh e /auth/logout', async () => {
    const tokens = await login();
    const refreshed = await post('/auth/refresh', { refreshToken: tokens.refreshToken });
    expect(refreshed.status).toBe(200);
    const pair = Tokens.parse(refreshed.body);
    expect(pair.refreshToken).not.toBe(tokens.refreshToken);
    expect((await post('/auth/refresh', { refreshToken: tokens.refreshToken })).status).toBe(401);
    expect((await post('/auth/logout', { refreshToken: pair.refreshToken })).status).toBe(204);
  });

  it('login errado dá 401 e campo inválido dá 422 com fields', async () => {
    const wrong = await post('/auth/login', { email: DEMO_EMAIL, password: 'senha-errada' });
    expect(wrong.status).toBe(401);
    expect(wrong.body).toMatchObject({ code: 'INVALID_CREDENTIALS' });
    const invalid = await post('/auth/login', { email: 'x', password: '1' });
    expect(invalid.status).toBe(422);
    expect(invalid.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('GET /me e GET /flags', async () => {
    const { accessToken } = await login();
    expect(MeResponse.safeParse((await call('/me', { token: accessToken })).body).success).toBe(
      true,
    );
    expect(Flags.safeParse((await call('/flags', { token: accessToken })).body).success).toBe(true);
    expect((await call('/me')).status).toBe(401);
  });

  it('GET /blocks/next e POST /answers', async () => {
    const { accessToken } = await login();
    const block = Block.parse((await call('/blocks/next', { token: accessToken })).body);
    const question = block.questions[0];
    const res = await post(
      '/answers',
      {
        answerId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000001',
        blockId: block.id,
        questionId: question.id,
        alternativeId: question.correctAlternativeId,
        elapsedMs: 12_000,
        answeredAtClient: NOW,
      },
      accessToken,
    );
    expect(res.status).toBe(200);
    const answer = AnswerResponse.parse(res.body);
    expect(answer.points.total).toBe(15);
    const next = Block.parse(
      (await call(`/blocks/next?afterBlockId=${block.id}`, { token: accessToken })).body,
    );
    expect(next.index).toBe(block.index + 1);
  });

  it('GET /ranking paginado e 422 acima de 50 por página', async () => {
    const { accessToken } = await login();
    const page = RankingResponse.parse(
      (await call('/ranking?page=1&perPage=10', { token: accessToken })).body,
    );
    expect(page.items).toHaveLength(10);
    expect(page.total).toBeGreaterThan(10);
    expect((await call('/ranking?perPage=51', { token: accessToken })).status).toBe(422);
  });

  it('GET /missions/today e POST /missions/claim', async () => {
    const { accessToken } = await login();
    const today = MissionsToday.parse((await call('/missions/today', { token: accessToken })).body);
    const claim = await post(
      '/missions/claim',
      { day: today.day, missionId: today.missions[0].id },
      accessToken,
    );
    expect(claim.status).toBe(409);
    expect(claim.body).toMatchObject({ code: 'MISSION_NOT_DONE' });
    expect(ClaimResponse.shape.alreadyClaimed).toBeDefined();
  });

  it('PUT /me/avatar recusa roupa bloqueada', async () => {
    const { accessToken, user } = await login();
    const ok = await call('/me/avatar', {
      method: 'PUT',
      body: JSON.stringify({ ...user.avatar, hairColor: 3 }),
      token: accessToken,
    });
    expect(User.safeParse(ok.body).success).toBe(true);
    const locked = await call('/me/avatar', {
      method: 'PUT',
      body: JSON.stringify({ ...user.avatar, equippedItemIds: ['outfit-7'] }),
      token: accessToken,
    });
    expect(locked.status).toBe(422);
  });

  it('rotas sociais: buscar, perfil, seguir e seguindo', async () => {
    const { accessToken } = await login();
    const found = UsersPage.parse(
      (await call('/users?query=a&page=1&perPage=5', { token: accessToken })).body,
    );
    expect(found.items.length).toBeGreaterThan(0);
    const other = found.items[0];
    expect(
      PublicProfile.safeParse((await call(`/users/${other.id}`, { token: accessToken })).body)
        .success,
    ).toBe(true);
    const follow = await call(`/users/${other.id}/follow`, { method: 'PUT', token: accessToken });
    expect(FollowResponse.parse(follow.body)).toEqual({ following: true });
    const following = UsersPage.parse((await call('/me/following', { token: accessToken })).body);
    expect(following.items.map((u) => u.id)).toContain(other.id);
    const unfollow = await call(`/users/${other.id}/follow`, {
      method: 'DELETE',
      token: accessToken,
    });
    expect(FollowResponse.parse(unfollow.body)).toEqual({ following: false });
    expect(
      (await call('/users/3f1c2d4e-5a6b-4c7d-8e9f-999999999999', { token: accessToken })).status,
    ).toBe(404);
  });
});
