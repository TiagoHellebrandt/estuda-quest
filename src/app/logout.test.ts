import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { resetMock } from '../../mock/msw';
import { createTestServices } from '../../test/utils';
import { logout } from './logout';

beforeEach(() => {
  resetMock({ seed: 2026, now: Date.parse('2026-12-12T15:00:00.000Z'), faults: 'off' });
});

describe('logout', () => {
  it('cancela as consultas em andamento antes de limpar o cache, para nada de quem saiu voltar', async () => {
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const calls: string[] = [];
    jest.spyOn(services.queryClient, 'cancelQueries').mockImplementation(async () => {
      calls.push('cancel');
    });
    jest.spyOn(services.queryClient, 'clear').mockImplementation(() => {
      calls.push('clear');
    });

    expect(await logout(services)).toBe(true);
    expect(calls).toEqual(['cancel', 'clear']);
    expect(services.session.getState().status).not.toBe('signedIn');
  });
});
