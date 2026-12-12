import { http, HttpResponse, type StrictRequest, type DefaultBodyType } from 'msw';

import type { MockUser } from './core/db';
import { createMockCore, type MockCore, type MockOptions } from './core/index';
import { answer, nextBlock } from './core/routes/answers';
import { authenticate, login, logout, refresh } from './core/routes/auth';
import { claim, missionsToday } from './core/routes/missions';
import { flags, me, putAvatar } from './core/routes/progress';
import { ranking } from './core/routes/ranking';
import type { MockResult } from './core/routes/result';
import { following, profile, searchUsers, setFollow } from './core/routes/social';

// Endereço base da API simulada. Os mesmos handlers rodam no Jest e dentro do app (msw/native).
export const API_URL = 'https://api.estudaquest.test';

let core: MockCore = createMockCore();

/** O mock/core atual; o painel de falhas e os testes mexem nele. */
export const getMock = (): MockCore => core;

export function resetMock(options: MockOptions = {}): MockCore {
  core = createMockCore(options);
  return core;
}

const respond = ({ status, body }: MockResult) =>
  body === undefined ? new HttpResponse(null, { status }) : HttpResponse.json(body, { status });

async function readJson(request: StrictRequest<DefaultBodyType>): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

type Authed = (
  user: MockUser,
  request: StrictRequest<DefaultBodyType>,
  url: URL,
) => MockResult | Promise<MockResult>;

/** Rota que exige token. Depois de responder, marca o último contato do aluno. */
const withUser =
  (handler: Authed) =>
  async ({ request }: { request: StrictRequest<DefaultBodyType> }) => {
    const user = authenticate(core, request.headers.get('authorization'));
    if (!('id' in user)) return respond(user);
    const result = await handler(user, request, new URL(request.url));
    user.lastContactAt = core.clock.iso();
    return respond(result);
  };

export const handlers = [
  http.get(`${API_URL}/health`, () => HttpResponse.json({ ok: true })),

  http.post(`${API_URL}/auth/login`, async ({ request }) =>
    respond(login(core, await readJson(request))),
  ),
  http.post(`${API_URL}/auth/refresh`, async ({ request }) =>
    respond(refresh(core, await readJson(request))),
  ),
  http.post(`${API_URL}/auth/logout`, async ({ request }) =>
    respond(logout(core, await readJson(request))),
  ),

  http.get(
    `${API_URL}/me`,
    withUser((user) => me(core, user)),
  ),
  http.get(
    `${API_URL}/flags`,
    withUser(() => flags(core)),
  ),
  http.put(
    `${API_URL}/me/avatar`,
    withUser(async (user, request) => putAvatar(core, user, await readJson(request))),
  ),
  http.get(
    `${API_URL}/blocks/next`,
    withUser((user, _r, url) => nextBlock(core, user, url.searchParams.get('afterBlockId'))),
  ),
  http.post(
    `${API_URL}/answers`,
    withUser(async (user, request) => answer(core, user, await readJson(request))),
  ),
  http.get(
    `${API_URL}/ranking`,
    withUser((user, _r, url) => ranking(core, user, url.searchParams)),
  ),
  http.get(
    `${API_URL}/missions/today`,
    withUser(() => missionsToday(core)),
  ),
  http.post(
    `${API_URL}/missions/claim`,
    withUser(async (user, request) => claim(core, user, await readJson(request))),
  ),

  // extras sociais (P2)
  http.get(
    `${API_URL}/users`,
    withUser((user, _r, url) => searchUsers(core, user, url.searchParams)),
  ),
  http.get(
    `${API_URL}/me/following`,
    withUser((user, _r, url) => following(core, user, url.searchParams)),
  ),
  http.get(
    `${API_URL}/users/:id`,
    withUser((user, _r, url) => profile(core, user, url.pathname.split('/')[2])),
  ),
  http.put(
    `${API_URL}/users/:id/follow`,
    withUser((user, _r, url) => setFollow(core, user, url.pathname.split('/')[2], true)),
  ),
  http.delete(
    `${API_URL}/users/:id/follow`,
    withUser((user, _r, url) => setFollow(core, user, url.pathname.split('/')[2], false)),
  ),
];
