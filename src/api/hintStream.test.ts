import { http, HttpResponse } from 'msw';

import { HINT_MAX_CHARS, LoginResponse, type HintRequest } from '@/domain/schemas';

import { DEMO_EMAIL, DEMO_PASSWORD, type MockUser } from '../../mock/core/db';
import type { MockCore } from '../../mock/core/index';
import { answer } from '../../mock/core/routes/answers';
import { API_URL, resetMock } from '../../mock/msw';
import { server } from '../../mock/server';
import {
  createFetchLines,
  createHintSource,
  createMockLines,
  HINT_IDLE_MS,
  HINT_TOTAL_MS,
  type HintTimer,
  type LinesOpener,
} from './hintStream';

const NOW = '2026-12-12T15:00:00.000Z';
const ANSWER_ID = '3f1c2d4e-5a6b-4c7d-8e9f-000000000001';

let core: MockCore;
let token: string;

/** Relógio de mentira: o teste dispara o tempo limite que quiser. */
function manualTimer() {
  const pending: { ms: number; fn: () => void; on: boolean }[] = [];
  const timer: HintTimer = (ms, fn) => {
    const entry = { ms, fn, on: true };
    pending.push(entry);
    return () => {
      entry.on = false;
    };
  };
  const fire = (ms: number) =>
    pending
      .filter((t) => t.on && t.ms === ms)
      .forEach((t) => {
        t.on = false;
        t.fn();
      });
  return { timer, fire };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

function userOf(): MockUser {
  const user = core.db.findUserByEmail(DEMO_EMAIL);
  if (!user) throw new Error('aluno de demonstração sumiu');
  return user;
}

/** Erra a 1ª questão do 1º bloco: só assim a dica existe. */
function wrongAnswer(): HintRequest {
  const block = core.data.blocks[0];
  const question = block.questions[0];
  const alternativeId = question.alternatives.find(
    (a) => a.id !== question.correctAlternativeId,
  )!.id;
  answer(core, userOf(), {
    answerId: ANSWER_ID,
    blockId: block.id,
    questionId: question.id,
    alternativeId,
    elapsedMs: 12_000,
    answeredAtClient: NOW,
  });
  return { questionId: question.id, alternativeId, answerId: ANSWER_ID };
}

function setup(open?: LinesOpener) {
  const reporter = { report: jest.fn() };
  const clock = manualTimer();
  const lines = open ?? createFetchLines({ baseUrl: API_URL, fetch, getAccessToken: () => token });
  const source = createHintSource({ open: lines, reporter, timer: clock.timer });
  return { source, reporter, fire: clock.fire };
}

function linesOf(...items: (string | 'hang')[]): LinesOpener {
  return async () =>
    (async function* () {
      for (const item of items) {
        if (item === 'hang') await new Promise(() => undefined);
        yield item;
      }
    })();
}

const start = JSON.stringify({
  type: 'start',
  hintId: 'h1',
  quota: { used: 1, limit: 3, resetsAt: '2026-12-13T03:00:00Z' },
});
const delta = (text: string) => JSON.stringify({ type: 'delta', text });
const end = JSON.stringify({ type: 'end' });

beforeEach(async () => {
  core = resetMock({ seed: 2026, now: Date.parse(NOW), faults: 'off' });
  core.sleep = (ms, signal) =>
    ms < 10_000
      ? Promise.resolve()
      : new Promise((_, reject) =>
          signal.addEventListener('abort', () => reject(new Error('aborted'))),
        );
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD }),
  });
  token = LoginResponse.parse(await response.json()).accessToken;
});

describe('hintStream', () => {
  it('lê o NDJSON linha a linha, mostra o texto aos poucos e termina com a dica inteira', async () => {
    const { source } = setup();
    const req = wrongAnswer();
    const seen: string[] = [];
    const outcome = await source.stream(req, { onText: (text) => seen.push(text) });
    const full = core.data.hintFor(req.questionId, req.alternativeId);
    expect(outcome).toMatchObject({ kind: 'done', text: full, quota: { used: 1, limit: 3 } });
    expect(seen.length).toBeGreaterThan(1);
    expect(seen.at(-1)).toBe(full);
    expect(full.startsWith(seen[0])).toBe(true);
  });

  it('Parar cancela: não sobra dica pela metade e nada chega depois', async () => {
    const { source } = setup(linesOf(start, delta('Pense na '), 'hang', delta('fórmula'), end));
    const controller = new AbortController();
    const seen: string[] = [];
    const run = source.stream(wrongAnswer(), {
      signal: controller.signal,
      onText: (text) => seen.push(text),
    });
    await tick();
    controller.abort();
    expect(await run).toEqual({ kind: 'stopped' });
    expect(seen).toEqual(['Pense na ']);
  });

  it('5 s sem nenhum pedaço: desiste, dica padrão, e a cota não é gasta', async () => {
    core.faults.set('hintStall', 'on');
    const { source, fire } = setup();
    const run = source.stream(wrongAnswer());
    await tick();
    fire(HINT_IDLE_MS);
    expect(await run).toEqual({ kind: 'fallback', reason: 'idleTimeout' });
    expect(userOf().hintsUsed.get('2026-12-12') ?? 0).toBe(0);
  });

  it('5 s sem pedaço novo depois de um pedaço: o tempo recomeça a cada pedaço e desiste', async () => {
    const { source, fire } = setup(linesOf(start, delta('Pense na '), 'hang'));
    const seen: string[] = [];
    const run = source.stream(wrongAnswer(), { onText: (text) => seen.push(text) });
    await tick();
    expect(seen).toEqual(['Pense na ']);
    fire(HINT_IDLE_MS);
    expect(await run).toEqual({ kind: 'fallback', reason: 'idleTimeout' });
  });

  it('20 s no total: corta a leitura depois de pedaços já recebidos, dica padrão', async () => {
    const { source, fire } = setup(linesOf(start, delta('Pense na '), 'hang'));
    const run = source.stream(wrongAnswer());
    await tick();
    fire(HINT_TOTAL_MS);
    expect(await run).toEqual({ kind: 'fallback', reason: 'totalTimeout' });
  });

  it('JSON quebrado do mock: corta, descarta o parcial, dica padrão e reportError', async () => {
    core.faults.set('hintBrokenJson', 'on');
    const { source, reporter } = setup();
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'brokenJson' });
    expect(reporter.report).toHaveBeenCalledTimes(1);
  });

  it('linha que é JSON mas foge do HintChunk também vira dica padrão', async () => {
    const { source, reporter } = setup(linesOf(start, JSON.stringify({ type: 'oi' }), end));
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'brokenJson' });
    expect(reporter.report).toHaveBeenCalled();
  });

  it('pedaço antes do start vira dica padrão', async () => {
    const { source } = setup(linesOf(delta('solto'), end));
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'brokenJson' });
  });

  it(`texto acima de ${HINT_MAX_CHARS} caracteres vira dica padrão`, async () => {
    const big = Array.from({ length: 4 }, () => delta('a'.repeat(200)));
    const { source } = setup(linesOf(start, ...big, end));
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'brokenJson' });
  });

  it('stream que acaba sem end vira dica padrão', async () => {
    const { source } = setup(linesOf(start, delta('Pense na ')));
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'incomplete' });
  });

  it('rede caída vira dica padrão', async () => {
    server.use(http.post(`${API_URL}/ai/hint`, () => HttpResponse.error()));
    const { source } = setup();
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'network' });
  });

  it('429 sem cota vira dica padrão e leva o code para a tela', async () => {
    userOf().hintsUsed.set('2026-12-12', 3);
    const { source } = setup();
    expect(await source.stream(wrongAnswer())).toEqual({
      kind: 'fallback',
      reason: 'rejected',
      code: 'HINT_LIMIT_REACHED',
    });
  });

  it('plano B: o mesmo resultado chamando o hintLines do mock direto', async () => {
    const { source } = setup(createMockLines({ getAccessToken: () => token }));
    const req = wrongAnswer();
    expect(await source.stream(req)).toMatchObject({
      kind: 'done',
      text: core.data.hintFor(req.questionId, req.alternativeId),
    });
  });

  it('plano B: sem sessão, o erro é o 401 do contrato do mock', async () => {
    const { source } = setup(createMockLines({ getAccessToken: () => 'vencido' }));
    expect(await source.stream(wrongAnswer())).toEqual({
      kind: 'fallback',
      reason: 'rejected',
      code: 'TOKEN_EXPIRED',
    });
  });

  it('plano B: falha do mock também termina na dica padrão', async () => {
    core.faults.set('hintBrokenJson', 'on');
    const { source } = setup(createMockLines({ getAccessToken: () => token }));
    expect(await source.stream(wrongAnswer())).toEqual({ kind: 'fallback', reason: 'brokenJson' });
  });
});

describe('Cota no começo da dica', () => {
  it('avisa a cota do servidor assim que o start chega, mesmo que a dica pare depois', async () => {
    const quota = { used: 1, limit: 3, resetsAt: '2026-12-13T03:00:00.000Z' };
    const { source, fire } = setup(
      linesOf(JSON.stringify({ type: 'start', hintId: 'h-1', quota }), 'hang'),
    );
    const onQuota = jest.fn();
    const outcome = source.stream(wrongAnswer(), { onQuota });
    await tick();
    expect(onQuota).toHaveBeenCalledWith(quota);
    fire(HINT_IDLE_MS);
    await expect(outcome).resolves.toEqual({ kind: 'fallback', reason: 'idleTimeout' });
  });
});
