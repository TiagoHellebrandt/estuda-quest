import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createMemorySecureStorage } from '@/lib/secureStorage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { createTestServices, type TestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const BANNER =
  'Sem internet. Suas respostas ficam salvas e o streak atualiza quando a internet voltar.';

async function signIn(services: TestServices) {
  await render(<AppRoot services={services} />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Ir para a tela de entrar' }));
  await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), DEMO_EMAIL);
  await fireEvent.changeText(screen.getByLabelText('Sua senha'), DEMO_PASSWORD);
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar na conta' }));
  await screen.findByRole('header', { name: 'Mapa do dia' });
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('sem internet', () => {
  it('a faixa aparece quando a rede cai e some quando volta', async () => {
    const services = createTestServices();
    await signIn(services);
    expect(screen.queryByRole('alert')).toBeNull();

    await act(async () => services.network.set(false));
    expect(screen.getByRole('alert', { name: BANNER })).toBeOnTheScreen();

    await act(async () => services.network.set(true));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('abrir o app sem rede, com sessão salva, entra no app com a faixa em vez de voltar ao login', async () => {
    const secure = createMemorySecureStorage();
    await createTestServices({ secure }).auth.login(DEMO_EMAIL, DEMO_PASSWORD);

    const reopened = createTestServices({ secure });
    reopened.network.set(false);
    setDeviceOnline(false);
    await render(<AppRoot services={reopened} />);
    expect(await screen.findByRole('header', { name: 'Mapa do dia' })).toBeOnTheScreen();
    expect(screen.getByRole('alert', { name: BANNER })).toBeOnTheScreen();
  });
});
