import { API_URL, getMock, resetMock } from './msw';
import { setDeviceOnline } from './offline';

beforeEach(() => {
  resetMock({ seed: 2026, faults: 'off' });
  setDeviceOnline(true);
});

afterAll(() => setDeviceOnline(true));

describe('sem internet dentro do app', () => {
  it('com rede, a chamada chega ao mock', async () => {
    const res = await fetch(`${API_URL}/health`);
    expect(res.status).toBe(200);
  });

  it('sem rede no aparelho (NetInfo), a chamada falha como rede caída', async () => {
    setDeviceOnline(false);
    await expect(fetch(`${API_URL}/health`)).rejects.toThrow(TypeError);
  });

  it('"Simular sem internet" no painel faz o mesmo', async () => {
    getMock().faults.set('offline', 'on');
    await expect(fetch(`${API_URL}/health`)).rejects.toThrow(TypeError);
    getMock().faults.set('offline', 'off');
    expect((await fetch(`${API_URL}/health`)).status).toBe(200);
  });

  it('quando a rede volta, a chamada passa de novo', async () => {
    setDeviceOnline(false);
    await expect(fetch(`${API_URL}/health`)).rejects.toThrow(TypeError);
    setDeviceOnline(true);
    expect((await fetch(`${API_URL}/health`)).status).toBe(200);
  });
});
