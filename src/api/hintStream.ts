import { HINT_MAX_CHARS, HintChunk, type HintQuota, type HintRequest } from '@/domain/schemas';
import type { Reporter } from '@/lib/reporter';

import { MockHttpError, hintLines } from '../../mock/core/hint';
import { authenticate } from '../../mock/core/routes/auth';
import { getMock } from '../../mock/msw';
import { ApiError, type FetchFn } from './httpClient';

export const HINT_IDLE_MS = 5_000; // sem pedaço novo; a contagem recomeça a cada pedaço
export const HINT_TOTAL_MS = 20_000; // a dica inteira

export type HintFallbackReason =
  'idleTimeout' | 'totalTimeout' | 'brokenJson' | 'incomplete' | 'network' | 'rejected';

/** Toda falha vira `fallback`: a tela mostra a dica padrão. `stopped` = o aluno tocou em Parar. */
export type HintOutcome =
  | { kind: 'done'; hintId: string; quota: HintQuota; text: string }
  | { kind: 'stopped' }
  | { kind: 'fallback'; reason: HintFallbackReason; code?: string };

export type HintStreamOptions = {
  signal?: AbortSignal;
  /** O texto acumulado até aqui, a cada pedaço válido. */
  onText?: (text: string) => void;
  /** A cota do servidor, no start: é quando a dica passa a contar. */
  onQuota?: (quota: HintQuota) => void;
};

/** Porta da dica (ARCHITECTURE.md, seção 3, "L"): expo/fetch ou o hintLines do mock, mesma leitura. */
export type HintSource = {
  stream: (req: HintRequest, options?: HintStreamOptions) => Promise<HintOutcome>;
};

/** Abre a resposta da dica e devolve as linhas NDJSON. Erro HTTP sai como ApiError. */
export type LinesOpener = (req: HintRequest, signal: AbortSignal) => Promise<AsyncIterable<string>>;

/** Agenda `fn` depois de `ms`; devolve o cancelamento. Os testes trocam por um relógio manual. */
export type HintTimer = (ms: number, fn: () => void) => () => void;

const realTimer: HintTimer = (ms, fn) => {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
};

class BrokenLine extends Error {}

function parseLine(line: string): HintChunk {
  let raw: unknown;
  try {
    raw = JSON.parse(line);
  } catch (error) {
    throw new BrokenLine(`linha NDJSON inválida: ${String(error)}`);
  }
  const parsed = HintChunk.safeParse(raw);
  if (!parsed.success) throw new BrokenLine(`linha fora do HintChunk: ${parsed.error.message}`);
  return parsed.data;
}

export function createHintSource(deps: {
  open: LinesOpener;
  reporter: Reporter;
  timer?: HintTimer;
}): HintSource {
  const timer = deps.timer ?? realTimer;

  return {
    async stream(req, options = {}) {
      const controller = new AbortController();
      let stop: 'stopped' | 'idleTimeout' | 'totalTimeout' | null = null;
      let rejectAbort: (reason: unknown) => void = () => undefined;
      const aborted = new Promise<never>((_, reject) => {
        rejectAbort = reject;
      });
      aborted.catch(() => undefined);
      const abort = (why: NonNullable<typeof stop>) => {
        if (stop) return;
        stop = why;
        controller.abort();
        rejectAbort(new Error(why));
      };
      /** Toda espera corre contra o cancelamento: Parar e tempo limite não ficam presos a ninguém. */
      const race = <T>(promise: Promise<T>) => Promise.race([promise, aborted]);

      const onUserAbort = () => abort('stopped');
      if (options.signal?.aborted) return { kind: 'stopped' };
      options.signal?.addEventListener('abort', onUserAbort);
      const cancelTotal = timer(HINT_TOTAL_MS, () => abort('totalTimeout'));
      let cancelIdle = timer(HINT_IDLE_MS, () => abort('idleTimeout'));
      let iterator: AsyncIterator<string> | null = null;

      try {
        iterator = (await race(deps.open(req, controller.signal)))[Symbol.asyncIterator]();
        let started: { hintId: string; quota: HintQuota } | null = null;
        let text = '';
        for (;;) {
          const next = await race(iterator.next());
          if (next.done) break;
          cancelIdle();
          cancelIdle = timer(HINT_IDLE_MS, () => abort('idleTimeout'));
          const chunk = parseLine(next.value);
          if (chunk.type === 'start') {
            if (started) throw new BrokenLine('start repetido');
            started = { hintId: chunk.hintId, quota: chunk.quota };
            options.onQuota?.(chunk.quota);
          } else if (!started) {
            throw new BrokenLine(`${chunk.type} antes do start`);
          } else if (chunk.type === 'delta') {
            text += chunk.text;
            if (text.length > HINT_MAX_CHARS) throw new BrokenLine('dica acima do tamanho máximo');
            options.onText?.(text);
          } else {
            return { kind: 'done', ...started, text };
          }
        }
        deps.reporter.report(new Error('stream da dica terminou sem end'), { path: '/ai/hint' });
        return { kind: 'fallback', reason: 'incomplete' };
      } catch (error) {
        if (stop === 'stopped') return { kind: 'stopped' };
        if (stop) return { kind: 'fallback', reason: stop };
        if (error instanceof BrokenLine) {
          deps.reporter.report(error, { path: '/ai/hint' });
          return { kind: 'fallback', reason: 'brokenJson' };
        }
        if (error instanceof ApiError && error.status > 0) {
          return { kind: 'fallback', reason: 'rejected', code: error.code };
        }
        return { kind: 'fallback', reason: 'network' };
      } finally {
        cancelTotal();
        cancelIdle();
        options.signal?.removeEventListener('abort', onUserAbort);
        if (!controller.signal.aborted) controller.abort(); // solta a conexão e o gerador do mock
        void iterator?.return?.()?.catch(() => undefined);
      }
    },
  };
}

/** Quebra os bytes em linhas, sem perder a linha dividida entre dois pedaços. */
async function* readLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) if (line.trim()) yield line;
    }
    buffer += decoder.decode();
    if (buffer.trim()) yield buffer;
  } finally {
    void reader.cancel().catch(() => undefined);
  }
}

const loadExpoFetch: FetchFn = async (url, init) => {
  const { fetch } = await import('expo/fetch');
  // O Response do expo/fetch não declara todos os campos do Response da web, mas o que esta porta lê
  // (ok, status, json() e body com getReader) ele tem; o cast só troca o nome do tipo.
  return fetch(url, init as Parameters<typeof fetch>[1]) as unknown as Response;
};

/** Caminho principal: POST /ai/hint lido em pedaços pelo expo/fetch (o teste injeta o fetch). */
export function createFetchLines(deps: {
  baseUrl: string;
  getAccessToken: () => string | null;
  fetch?: FetchFn;
}): LinesOpener {
  const fetchFn = deps.fetch ?? loadExpoFetch;
  return async (req, signal) => {
    const headers: Record<string, string> = {
      accept: 'application/x-ndjson',
      'content-type': 'application/json',
    };
    const token = deps.getAccessToken();
    if (token) headers.authorization = `Bearer ${token}`;
    let response: Response;
    try {
      response = await fetchFn(`${deps.baseUrl}/ai/hint`, {
        method: 'POST',
        headers,
        body: JSON.stringify(req),
        signal,
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', 'Sem conexão');
    }
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      const code =
        typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
          ? body.code
          : `HTTP_${response.status}`;
      throw new ApiError(response.status, code, `HTTP ${response.status}`);
    }
    if (!response.body) throw new ApiError(response.status, 'EMPTY_BODY', 'Resposta sem corpo');
    return readLines(response.body);
  };
}

/** O erro do contrato que o mock devolveu (code e message do corpo). */
function mockResultError(result: { status: number; body?: unknown }): ApiError {
  const body = result.body;
  const field = (name: 'code' | 'message') =>
    typeof body === 'object' && body !== null && name in body
      ? (body as Record<typeof name, unknown>)[name]
      : undefined;
  const code = field('code');
  const message = field('message');
  return new ApiError(
    result.status,
    typeof code === 'string' ? code : `HTTP_${result.status}`,
    typeof message === 'string' ? message : `HTTP ${result.status}`,
  );
}

/**
 * Plano B do DATA-API: o expo/fetch não passa pelo MSW e o Hermes não tem ReadableStream, então no
 * app a porta chama direto o gerador hintLines do mock/core. A leitura das linhas é a mesma.
 */
export function createMockLines(deps: { getAccessToken: () => string | null }): LinesOpener {
  return async (req, signal) => {
    const core = getMock();
    const user = authenticate(core, `Bearer ${deps.getAccessToken() ?? ''}`);
    if (!('id' in user)) throw mockResultError(user);
    const lines = hintLines(core, user, req, signal);
    return {
      [Symbol.asyncIterator]: () => ({
        next: () =>
          lines.next().catch((error: unknown) => {
            if (error instanceof MockHttpError) {
              throw new ApiError(error.status, error.code, error.message);
            }
            throw error;
          }),
        return: () => lines.return(undefined),
      }),
    };
  };
}
