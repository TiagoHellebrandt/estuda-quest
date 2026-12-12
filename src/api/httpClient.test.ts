import { z } from 'zod';

import { ApiError, createHttpClient } from './httpClient';

const BASE = 'https://api.test';
const Thing = z.object({ id: z.string(), count: z.int() });

type Call = { url: string; init: RequestInit };

function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: Call[] = [];
  const fetchFn = async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    return respond();
  };
  return { fetchFn, calls };
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function client(respond: () => Response | Promise<Response>, token: string | null = 'token-1') {
  const { fetchFn, calls } = fakeFetch(respond);
  const reporter = { report: jest.fn() };
  const http = createHttpClient({
    baseUrl: BASE,
    fetch: fetchFn,
    reporter,
    getAccessToken: () => token,
  });
  return { http, calls, reporter };
}

describe('createHttpClient', () => {
  it('devolve a resposta já validada pelo schema', async () => {
    const { http } = client(() => json({ id: 'a', count: 2 }));
    await expect(http.request({ method: 'GET', path: '/thing', schema: Thing })).resolves.toEqual({
      id: 'a',
      count: 2,
    });
  });

  it('manda o corpo em JSON e o token no Authorization', async () => {
    const { http, calls } = client(() => json({ id: 'a', count: 1 }));
    await http.request({ method: 'POST', path: '/thing', body: { x: 1 }, schema: Thing });
    expect(calls[0].url).toBe(`${BASE}/thing`);
    expect(calls[0].init.body).toBe('{"x":1}');
    const headers = new Headers(calls[0].init.headers);
    expect(headers.get('authorization')).toBe('Bearer token-1');
    expect(headers.get('content-type')).toBe('application/json');
  });

  it('sem token, não manda Authorization', async () => {
    const { http, calls } = client(() => json({ id: 'a', count: 1 }), null);
    await http.request({ method: 'GET', path: '/thing', schema: Thing });
    expect(new Headers(calls[0].init.headers).has('authorization')).toBe(false);
  });

  it('resposta fora do schema vira erro tratado e vai para o reporter', async () => {
    const { http, reporter } = client(() => json({ id: 'a', count: 'muitos' }));
    const error = await http
      .request({ method: 'GET', path: '/thing', schema: Thing })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: 'INVALID_RESPONSE', status: 200 });
    expect(reporter.report).toHaveBeenCalledTimes(1);
  });

  it('erro do contrato vira ApiError com code, message e fields', async () => {
    const { http } = client(() =>
      json(
        { code: 'VALIDATION_ERROR', message: 'Dados inválidos', fields: { email: ['inválido'] } },
        422,
      ),
    );
    await expect(http.request({ method: 'POST', path: '/x', schema: Thing })).rejects.toMatchObject(
      {
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos',
        fields: { email: ['inválido'] },
      },
    );
  });

  it('erro fora do contrato vira um código genérico pelo status', async () => {
    const { http } = client(() => new Response('<html>erro</html>', { status: 502 }));
    await expect(http.request({ method: 'GET', path: '/x', schema: Thing })).rejects.toMatchObject({
      status: 502,
      code: 'HTTP_502',
    });
  });

  it('rede caída vira NETWORK_ERROR', async () => {
    const { http } = client(() => Promise.reject(new TypeError('Network request failed')));
    await expect(http.request({ method: 'GET', path: '/x', schema: Thing })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('204 sem corpo devolve undefined', async () => {
    const { http } = client(() => new Response(null, { status: 204 }));
    await expect(
      http.request({ method: 'POST', path: '/logout', schema: z.undefined() }),
    ).resolves.toBeUndefined();
  });
});
