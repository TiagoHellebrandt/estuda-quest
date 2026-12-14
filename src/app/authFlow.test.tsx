import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { AppRoot } from './AppRoot';
import { createServices } from './services';
import { MeResponse } from '@/domain/schemas';
import { createManualNetwork } from '@/lib/network';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createMemoryStorage } from '@/lib/storage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

async function renderApp() {
  const services = createServices({
    fetch: (url, init) => fetch(url, init),
    secure: createMemorySecureStorage(),
    storage: createMemoryStorage(),
    network: createManualNetwork(),
    reporter: { report: jest.fn() },
    avatarOnFirstLogin: false, // o Criar avatar do primeiro login tem o teste dele (createAvatar)
  });
  await render(<AppRoot services={services} />);
  return services;
}

async function goToLogin() {
  await fireEvent.press(await screen.findByRole('button', { name: 'Já tenho conta' }));
  expect(await screen.findByRole('header', { name: 'Que bom te ver de novo' })).toBeOnTheScreen();
}

async function fillAndSubmit(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), email);
  await fireEvent.changeText(screen.getByLabelText('Sua senha'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar na conta' }));
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Boas-vindas e Entrar', () => {
  it('sem sessão salva, abre nas Boas-vindas e vai para Entrar', async () => {
    await renderApp();
    expect(
      await screen.findByText('Ande pelo mapa, abra os baús e responda. Acertou, ganhou pontos.'),
    ).toBeOnTheScreen();
    await goToLogin();
  });

  it('login certo entra no app', async () => {
    await renderApp();
    await goToLogin();
    await fillAndSubmit(DEMO_EMAIL, DEMO_PASSWORD);
    expect(await screen.findByRole('header', { name: 'Mapa de hoje' })).toBeOnTheScreen();
  });

  it('login errado mostra a mensagem e continua em Entrar', async () => {
    await renderApp();
    await goToLogin();
    await fillAndSubmit(DEMO_EMAIL, 'senha-errada');
    expect(
      await screen.findByText('E-mail ou senha não conferem. Confira e tente de novo.'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Que bom te ver de novo' })).toBeOnTheScreen();
  });

  it('e-mail inválido e senha curta avisam sem chamar o servidor', async () => {
    const services = await renderApp();
    const spy = jest.spyOn(services.auth, 'login');
    await goToLogin();
    await fillAndSubmit('aluno', '123');
    expect(await screen.findByText('Esse e-mail parece incompleto.')).toBeOnTheScreen();
    expect(screen.getByText('A senha tem pelo menos 8 caracteres.')).toBeOnTheScreen();
    expect(spy).not.toHaveBeenCalled();
  });

  it('refresh falho volta para Entrar com o aviso de sessão expirada', async () => {
    const services = await renderApp();
    await goToLogin();
    await fillAndSubmit(DEMO_EMAIL, DEMO_PASSWORD);
    await screen.findByRole('header', { name: 'Mapa de hoje' });
    getMock().clock.advance(61 * 60 * 1000);
    getMock().db.refreshTokens.clear();
    let failure: unknown;
    await act(async () => {
      failure = await services.http
        .request({ method: 'GET', path: '/me', schema: MeResponse })
        .catch((error: unknown) => error);
    });
    expect(failure).toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(await screen.findByText('Sua sessão expirou. Entre de novo.')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Que bom te ver de novo' })).toBeOnTheScreen();
  });
});
