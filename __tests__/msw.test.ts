import { http, HttpResponse } from 'msw';

import { server } from '../mock/server';

describe('MSW no Jest', () => {
  it('responde a um fetch com o handler registrado', async () => {
    const response = await fetch('https://api.estudaquest.test/health');

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('deixa um teste trocar a resposta de uma rota', async () => {
    server.use(
      http.get('https://api.estudaquest.test/health', () =>
        HttpResponse.json(
          { code: 'INTERNAL_ERROR', message: 'Falha simulada', fields: {} },
          { status: 500 },
        ),
      ),
    );

    const response = await fetch('https://api.estudaquest.test/health');

    expect(response.status).toBe(500);
  });

  it('falha quando a requisição não tem handler', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(fetch('https://api.estudaquest.test/sem-handler')).rejects.toThrow();
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('sem-handler'));

    consoleError.mockRestore();
  });
});
