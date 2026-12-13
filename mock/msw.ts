import { http, HttpResponse, type StrictRequest, type DefaultBodyType } from 'msw';

import { API_URL } from '@/api/config';
import { HintRequest } from '@/domain/schemas';

import type { MockUser } from './core/db';
import { hintLines, MockHttpError } from './core/hint';
import { createMockCore, type MockCore, type MockOptions } from './core/index';
import { answer, nextBlock } from './core/routes/answers';
import { authenticate, login, logout, refresh } from './core/routes/auth';
import { claim, missionsToday } from './core/routes/missions';
import { flags, me, putAvatar } from './core/routes/progress';
import { ranking } from './core/routes/ranking';
import { invalid, type MockResult } from './core/routes/result';
import { followList, profile, searchUsers, setFollow } from './core/routes/social';
import { isDeviceOnline } from './offline';

// Os mesmos handlers rodam no Jest e dentro do app (msw/native).
export { API_URL };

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

type Params = Readonly<Record<string, string | readonly string[] | undefined>>;

type Authed = (
  user: MockUser,
  request: StrictRequest<DefaultBodyType>,
  url: URL,
  params: Params,
) => MockResult | Response | Promise<MockResult | Response>;

/** O :id da rota, pelos parâmetros do MSW (vale com qualquer prefixo no API_URL). */
const idParam = (params: Params): string => {
  const id = params.id;
  return typeof id === 'string' ? id : '';
};

type ResolverInfo = { request: StrictRequest<DefaultBodyType>; params: Params };

/** Rota que exige token. Depois de responder, marca o último contato do aluno. */
const withUser =
  (handler: Authed) =>
  async ({ request, params }: ResolverInfo) => {
    const user = authenticate(core, request.headers.get('authorization'));
    if (!('id' in user)) return respond(user);
    const result = await handler(user, request, new URL(request.url), params);
    user.lastContactAt = core.clock.iso();
    return result instanceof Response ? result : respond(result);
  };

type Resolver = (info: ResolverInfo) => Response | Promise<Response>;

/** Toda rota passa por aqui: sem rede no aparelho ou "Simular sem internet", falha como rede caída. */
const route = (method: 'get' | 'post' | 'put' | 'delete', path: string, resolver: Resolver) =>
  http[method](`${API_URL}${path}`, (info) =>
    !isDeviceOnline() || core.faults.mode('offline') === 'on'
      ? HttpResponse.error()
      : resolver(info),
  );

export const handlers = [
  route('get', `/health`, () => HttpResponse.json({ ok: true })),

  route('post', `/auth/login`, async ({ request }) =>
    respond(login(core, await readJson(request))),
  ),
  route('post', `/auth/refresh`, async ({ request }) =>
    respond(refresh(core, await readJson(request))),
  ),
  route('post', `/auth/logout`, async ({ request }) =>
    respond(logout(core, await readJson(request))),
  ),

  route(
    'get',
    `/me`,
    withUser((user) => me(core, user)),
  ),
  route(
    'get',
    `/flags`,
    withUser(() => flags(core)),
  ),
  route(
    'put',
    `/me/avatar`,
    withUser(async (user, request) => putAvatar(core, user, await readJson(request))),
  ),
  route(
    'get',
    `/blocks/next`,
    withUser((user, _r, url) => nextBlock(core, user, url.searchParams.get('afterBlockId'))),
  ),
  route(
    'post',
    `/answers`,
    withUser(async (user, request) => answer(core, user, await readJson(request))),
  ),
  route(
    'get',
    `/ranking`,
    withUser((user, _r, url) => ranking(core, user, url.searchParams)),
  ),
  route(
    'get',
    `/missions/today`,
    withUser(() => missionsToday(core)),
  ),
  route(
    'post',
    `/missions/claim`,
    withUser(async (user, request) => claim(core, user, await readJson(request))),
  ),

  route(
    'post',
    `/ai/hint`,
    withUser(async (user, request) => hintResponse(user, request)),
  ),

  // extras sociais (P2)
  route(
    'get',
    `/users`,
    withUser((user, _r, url) => searchUsers(core, user, url.searchParams)),
  ),
  ...(['followers', 'following'] as const).flatMap((list) => [
    route(
      'get',
      `/me/${list}`,
      withUser((user, _r, url) => followList(core, user, user.id, list, url.searchParams)),
    ),
    route(
      'get',
      `/users/:id/${list}`,
      withUser((user, _r, url, params) =>
        followList(core, user, idParam(params), list, url.searchParams),
      ),
    ),
  ]),
  route(
    'get',
    `/users/:id`,
    withUser((user, _r, _url, params) => profile(core, user, idParam(params))),
  ),
  route(
    'put',
    `/users/:id/follow`,
    withUser((user, _r, _url, params) => setFollow(core, user, idParam(params), true)),
  ),
  route(
    'delete',
    `/users/:id/follow`,
    withUser((user, _r, _url, params) => setFollow(core, user, idParam(params), false)),
  ),
];

/** NDJSON em streaming; os erros que vêm antes do primeiro pedaço viram resposta JSON comum. */
async function hintResponse(
  user: MockUser,
  request: StrictRequest<DefaultBodyType>,
): Promise<MockResult | Response> {
  const parsed = HintRequest.safeParse(await readJson(request));
  if (!parsed.success) return invalid(parsed.error);
  const lines = hintLines(core, user, parsed.data, request.signal);
  let first: IteratorResult<string>;
  try {
    first = await lines.next();
  } catch (error) {
    if (!(error instanceof MockHttpError)) throw error;
    return { status: error.status, body: { code: error.code, message: error.message, fields: {} } };
  }
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(`${first.value}\n`));
        for await (const line of lines) controller.enqueue(encoder.encode(`${line}\n`));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
  return new HttpResponse(stream, { headers: { 'content-type': 'application/x-ndjson' } });
}
