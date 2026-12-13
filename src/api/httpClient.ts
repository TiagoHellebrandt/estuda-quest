import type { z } from 'zod';

import { ApiError as ApiErrorSchema } from '@/domain/schemas';
import type { Reporter } from '@/lib/reporter';

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

/** Todo erro da API vira isto: code, message e fields, como no contrato (DATA-API.md). */
export class ApiError extends Error {
  constructor(
    readonly status: number, // 0 = sem resposta (rede caída)
    readonly code: string,
    message: string,
    readonly fields: Readonly<Record<string, string[]>> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type RequestOptions<T> = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: unknown;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  auth?: boolean; // false: sem token e sem renovação (login, refresh, logout)
};

export type HttpClient = { request: <T>(options: RequestOptions<T>) => Promise<T> };

export type HttpClientDeps = {
  baseUrl: string;
  fetch: FetchFn;
  reporter: Reporter;
  getAccessToken: () => string | null;
  /** Renovação única do token; true = renovou e a chamada pode repetir. */
  refreshSession?: () => Promise<boolean>;
};

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export function createHttpClient(deps: HttpClientDeps): HttpClient {
  async function send(options: RequestOptions<unknown>): Promise<Response> {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (options.body !== undefined) headers['content-type'] = 'application/json';
    const token = options.auth === false ? null : deps.getAccessToken();
    if (token) headers.authorization = `Bearer ${token}`;
    try {
      return await deps.fetch(`${deps.baseUrl}${options.path}`, {
        method: options.method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: options.signal,
      });
    } catch (error) {
      if (options.signal?.aborted) throw error;
      throw new ApiError(0, 'NETWORK_ERROR', 'Sem conexão');
    }
  }

  return {
    async request<T>(options: RequestOptions<T>): Promise<T> {
      let response = await send(options as RequestOptions<unknown>);
      if (response.status === 401 && options.auth !== false && deps.refreshSession) {
        if (!(await deps.refreshSession())) {
          throw new ApiError(401, 'SESSION_EXPIRED', 'Sessão expirada');
        }
        response = await send(options as RequestOptions<unknown>); // repete uma vez só
      }
      const body = await readBody(response);
      if (!response.ok) {
        const error = ApiErrorSchema.safeParse(body);
        throw error.success
          ? new ApiError(response.status, error.data.code, error.data.message, error.data.fields)
          : new ApiError(response.status, `HTTP_${response.status}`, `HTTP ${response.status}`);
      }
      const parsed = options.schema.safeParse(body);
      if (!parsed.success) {
        deps.reporter.report(parsed.error, { path: options.path, status: response.status });
        throw new ApiError(response.status, 'INVALID_RESPONSE', 'Resposta fora do contrato');
      }
      return parsed.data;
    },
  };
}
