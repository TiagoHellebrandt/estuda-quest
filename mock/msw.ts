import { http, HttpResponse } from 'msw';

// Endereço base da API simulada. Os mesmos handlers rodam no Jest e, na F03, dentro do app (msw/native).
export const API_URL = 'https://api.estudaquest.test';

// Por enquanto só a rota de saúde; as 12 rotas do contrato (docs/DATA-API.md) entram na F03.
export const handlers = [http.get(`${API_URL}/health`, () => HttpResponse.json({ ok: true }))];
