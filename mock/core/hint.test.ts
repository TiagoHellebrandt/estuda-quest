import { HintChunk, LoginResponse } from '@/domain/schemas';

import { API_URL, getMock, resetMock } from '../msw';
import { DEMO_EMAIL, DEMO_PREMIUM_EMAIL, type MockUser } from './db';
import { hintLines, MockHttpError } from './hint';
import type { MockCore } from './index';
import { answer } from './routes/answers';

const NOW = '2026-12-12T15:00:00.000Z';
const uuid = (n: number) => `3f1c2d4e-5a6b-4c7d-8e9f-${String(n).padStart(12, '0')}`;

let core: MockCore;
let sleeps: number[];

beforeEach(() => {
  core = resetMock({ seed: 2026, now: Date.parse(NOW), faults: 'off' });
  sleeps = [];
  core.sleep = (ms, signal) => {
    sleeps.push(ms);
    if (ms < 10_000) return Promise.resolve();
    // parada: só termina se alguém cancelar
    return new Promise((_, reject) =>
      signal.addEventListener('abort', () => reject(new Error('aborted'))),
    );
  };
});

function userOf(email = DEMO_EMAIL): MockUser {
  const user = core.db.findUserByEmail(email);
  if (!user) throw new Error('aluno de demonstração sumiu');
  return user;
}

/** Responde a 1ª questão do 1º bloco; errada por padrão. */
function answerFirst(user: MockUser, answerId: string, wrong = true) {
  const block = core.data.blocks[0];
  const question = block.questions[0];
  const alternativeId = wrong
    ? question.alternatives.find((a) => a.id !== question.correctAlternativeId)!.id
    : question.correctAlternativeId;
  answer(core, user, {
    answerId,
    blockId: block.id,
    questionId: question.id,
    alternativeId,
    elapsedMs: 12_000,
    answeredAtClient: NOW,
  });
  return { questionId: question.id, alternativeId, answerId };
}

async function collect(lines: AsyncGenerator<string>) {
  const out: string[] = [];
  for await (const line of lines) out.push(line);
  return out;
}

describe('hintLines', () => {
  it('manda start com a cota, os pedaços da dica e end', async () => {
    const user = userOf();
    const req = answerFirst(user, uuid(1));
    const lines = await collect(hintLines(core, user, req, new AbortController().signal));
    const chunks = lines.map((l) => HintChunk.parse(JSON.parse(l)));
    expect(chunks[0]).toMatchObject({ type: 'start', quota: { used: 1, limit: 3 } });
    expect(chunks.at(-1)).toEqual({ type: 'end' });
    const text = chunks.flatMap((c) => (c.type === 'delta' ? [c.text] : [])).join('');
    expect(text).toBe(core.data.hintFor(req.questionId, req.alternativeId));
  });

  it('espera entre 60 e 180 ms entre os pedaços', async () => {
    const user = userOf();
    await collect(hintLines(core, user, answerFirst(user, uuid(1)), new AbortController().signal));
    expect(sleeps.length).toBeGreaterThan(0);
    expect(sleeps.every((ms) => ms >= 60 && ms <= 180)).toBe(true);
  });

  it('na parada não manda nada, termina ao cancelar e não gasta cota', async () => {
    const user = userOf();
    const req = answerFirst(user, uuid(1));
    core.faults.set('hintStall', 'on');
    const controller = new AbortController();
    const lines: string[] = [];
    const run = (async () => {
      for await (const line of hintLines(core, user, req, controller.signal)) lines.push(line);
    })();
    await Promise.resolve();
    controller.abort();
    await expect(run).rejects.toThrow('aborted');
    expect(lines).toEqual([]);
    expect(user.hintsUsed.get('2026-12-12') ?? 0).toBe(0);
  });

  it('JSON quebrado: uma linha inválida e a cota volta', async () => {
    const user = userOf();
    core.faults.set('hintBrokenJson', 'on');
    const lines = await collect(
      hintLines(core, user, answerFirst(user, uuid(1)), new AbortController().signal),
    );
    expect(() => lines.forEach((l) => JSON.parse(l))).toThrow();
    expect(lines.some((l) => l.includes('"type":"end"'))).toBe(false);
    expect(user.hintsUsed.get('2026-12-12') ?? 0).toBe(0);
  });

  it('sem cota no Freemium dá 429 HINT_LIMIT_REACHED; o Premium não tem limite', async () => {
    const user = userOf();
    user.hintsUsed.set('2026-12-12', 3);
    const req = answerFirst(user, uuid(1));
    await expect(collect(hintLines(core, user, req, new AbortController().signal))).rejects.toEqual(
      new MockHttpError(429, 'HINT_LIMIT_REACHED', 'Você usou as 3 dicas de hoje'),
    );
    const premium = userOf(DEMO_PREMIUM_EMAIL);
    premium.hintsUsed.set('2026-12-12', 50);
    const premiumReq = answerFirst(premium, uuid(2));
    expect(
      (await collect(hintLines(core, premium, premiumReq, new AbortController().signal))).length,
    ).toBeGreaterThan(2);
  });

  it('dica só depois de errar: resposta certa ou inexistente dá 409 HINT_NOT_ALLOWED', async () => {
    const user = userOf();
    const right = answerFirst(user, uuid(1), false);
    await expect(
      collect(hintLines(core, user, right, new AbortController().signal)),
    ).rejects.toMatchObject({
      status: 409,
      code: 'HINT_NOT_ALLOWED',
    });
    await expect(
      collect(hintLines(core, user, { ...right, answerId: uuid(9) }, new AbortController().signal)),
    ).rejects.toMatchObject({ status: 409 });
  });
});

describe('POST /ai/hint pelo MSW', () => {
  it('responde NDJSON com uma linha por pedaço', async () => {
    const login = LoginResponse.parse(
      await (
        await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          body: JSON.stringify({ email: DEMO_EMAIL, password: 'estuda123' }),
        })
      ).json(),
    );
    const req = answerFirst(userOf(), uuid(1));
    const res = await fetch(`${API_URL}/ai/hint`, {
      method: 'POST',
      headers: { authorization: `Bearer ${login.accessToken}` },
      body: JSON.stringify(req),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/x-ndjson');
    const lines = (await res.text()).trim().split('\n');
    expect(lines.map((l) => HintChunk.parse(JSON.parse(l)).type)).toEqual(
      expect.arrayContaining(['start', 'delta', 'end']),
    );
    expect(getMock()).toBe(core);
  });
});
