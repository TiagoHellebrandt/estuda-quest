import { mergeRankingPages } from '@/domain/ranking';
import {
  AnswerResponse,
  Block,
  LoginResponse,
  MissionsToday,
  RankingResponse,
} from '@/domain/schemas';

import { DEMO_EMAIL, DEMO_PASSWORD } from './core/db';
import { API_URL, getMock, resetMock } from './msw';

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
  return LoginResponse.parse(
    (await post('/auth/login', { email: DEMO_EMAIL, password: DEMO_PASSWORD })).body,
  );
}
const uuid = (n: number) => `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`;

async function firstBlock(token: string) {
  return Block.parse((await call('/blocks/next', { token })).body);
}
const answerOf = (block: Block, i: number, answerId: string) => ({
  answerId,
  blockId: block.id,
  questionId: block.questions[i].id,
  alternativeId: block.questions[i].correctAlternativeId,
  elapsedMs: 12_000,
  answeredAtClient: NOW,
});

beforeEach(() => {
  resetMock({ seed: 2026, now: Date.parse(NOW), faults: 'off' });
});

describe('falhas do PDF no mock', () => {
  it('POST /answers grava e responde 500; o retry com o mesmo answerId soma uma vez só', async () => {
    const { accessToken } = await login();
    const block = await firstBlock(accessToken);
    getMock().faults.set('answers500', 'on');
    const first = await post('/answers', answerOf(block, 0, uuid(1)), accessToken);
    expect(first.status).toBe(500);
    expect(first.body).toMatchObject({ code: 'INTERNAL_ERROR' });
    getMock().faults.set('answers500', 'off');
    const retry = AnswerResponse.parse(
      (await post('/answers', answerOf(block, 0, uuid(1)), accessToken)).body,
    );
    expect(retry.replayed).toBe(true);
    expect(retry.totals.totalPoints).toBe(15);
    expect(retry.totals.questionsAnswered).toBe(1);
  });

  it('GET /ranking traz empates resolvidos por chegada e id, sem posição dividida', async () => {
    const { accessToken } = await login();
    const page = RankingResponse.parse(
      (await call('/ranking?perPage=50', { token: accessToken })).body,
    );
    const points = page.items.map((i) => i.weekPoints);
    expect(new Set(points).size).toBeLessThan(points.length); // há empates
    expect(page.items.map((i) => i.position)).toEqual(page.items.map((_, i) => i + 1));
    for (let i = 1; i < page.items.length; i++) {
      const [a, b] = [page.items[i - 1], page.items[i]];
      if (a.weekPoints !== b.weekPoints) continue;
      const order =
        Date.parse(a.reachedAt) - Date.parse(b.reachedAt) || (a.userId < b.userId ? -1 : 1);
      expect(order).toBeLessThan(0);
    }
  });

  it('GET /ranking muda de posição entre as páginas e o app junta sem repetir', async () => {
    const { accessToken } = await login();
    const page1 = RankingResponse.parse(
      (await call('/ranking?page=1&perPage=10', { token: accessToken })).body,
    );
    getMock().faults.set('rankingShift', 'on');
    const page2 = RankingResponse.parse(
      (await call('/ranking?page=2&perPage=10', { token: accessToken })).body,
    );
    const ids1 = new Set(page1.items.map((i) => i.userId));
    expect(page2.items.some((i) => ids1.has(i.userId))).toBe(true);
    const merged = mergeRankingPages([page1.items, page2.items]);
    expect(new Set(merged.map((i) => i.userId)).size).toBe(merged.length);
  });

  it('o token vence na 3ª resposta do bloco, e as chamadas seguintes também recebem 401', async () => {
    const { accessToken, refreshToken } = await login();
    const block = await firstBlock(accessToken);
    getMock().faults.set('token401', 'on');
    expect((await post('/answers', answerOf(block, 0, uuid(1)), accessToken)).status).toBe(200);
    expect((await post('/answers', answerOf(block, 1, uuid(2)), accessToken)).status).toBe(200);
    const third = await post('/answers', answerOf(block, 2, uuid(3)), accessToken);
    expect(third.status).toBe(401);
    expect(third.body).toMatchObject({ code: 'TOKEN_EXPIRED' });
    expect(
      (await call(`/blocks/next?afterBlockId=${block.id}`, { token: accessToken })).status,
    ).toBe(401);
    const renewed = LoginResponse.omit({ user: true }).parse(
      (await post('/auth/refresh', { refreshToken })).body,
    );
    getMock().faults.set('token401', 'off');
    expect((await post('/answers', answerOf(block, 2, uuid(3)), renewed.accessToken)).status).toBe(
      200,
    );
  });

  it('no modo automático o token vence uma vez só por sessão do mock', async () => {
    const { accessToken } = await login();
    const block = await firstBlock(accessToken);
    getMock().faults.set('token401', 'auto');
    await post('/answers', answerOf(block, 0, uuid(1)), accessToken);
    await post('/answers', answerOf(block, 1, uuid(2)), accessToken);
    expect((await post('/answers', answerOf(block, 2, uuid(3)), accessToken)).status).toBe(401);
    const { accessToken: again } = await login();
    expect((await post('/answers', answerOf(block, 2, uuid(3)), again)).status).toBe(200);
  });

  it('GET /missions/today traz campo fora do schema ou meta impossível', async () => {
    const { accessToken } = await login();
    getMock().faults.set('missionsInvalid', 'on');
    const results = await Promise.all(
      Array.from({ length: 6 }, () => call('/missions/today', { token: accessToken })),
    );
    for (const { status, body } of results) {
      expect(status).toBe(200);
      expect(MissionsToday.safeParse(body).success).toBe(false);
    }
    const reasons = results.map(({ body }) => {
      const missions = (body as { missions: Record<string, unknown>[] }).missions;
      return missions.some((m) => 'bonusCoins' in m) ? 'extra' : 'target';
    });
    expect(new Set(reasons)).toEqual(new Set(['extra', 'target']));
  });
});
