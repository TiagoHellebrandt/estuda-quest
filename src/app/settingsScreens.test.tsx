import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';

import { ME_KEY } from '@/api/me';
import { texts } from '@/content/pt-BR';
import { settingsText } from '@/content/pt-BR.extras';
import { createMemoryStorage } from '@/lib/storage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { API_URL, resetMock } from '../../mock/msw';
import { server } from '../../mock/server';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices, type TestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// R16: Configurações (S21) e Notificações (S22), pela navegação real.

// O topo do perfil tem o nome do aluno de demonstração (PerfilNovo.dc.html).
const PROFILE = 'Você';
const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const button = (name: string) => screen.findByRole('button', { name });
const header = (name: string) => screen.findByRole('header', { name });
const press = async (name: string) => fireEvent.press(await button(name));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const toggle = (name: string) => screen.getByRole('switch', { name });

async function logIn(email: string) {
  await press('Ir para a tela de entrar');
  await header('Entrar');
  await type('Seu e-mail', email);
  await type('Sua senha', DEMO_PASSWORD);
  await press('Entrar na conta');
  await header('Mapa de hoje');
}

async function openSettings(services: TestServices = createTestServices()) {
  const view = await render(<AppRoot services={services} />);
  await logIn(DEMO_EMAIL);
  await fireEvent.press(await screen.findByRole('tab', { name: texts.tabs.profile }));
  await header(PROFILE);
  await press(texts.profile.settingsA11y);
  await header(settingsText.title);
  return view;
}

const pendingAnswer = {
  answerId: '3f2b8a1e-9c4d-4e7a-8b2f-1a5c6d7e8f90',
  blockId: 'b1',
  questionId: 'q1',
  alternativeId: 'a',
  elapsedMs: 1000,
  answeredAtClient: '2026-12-12T15:00:00.000Z',
  leftAppDuringQuestion: false,
};

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Configurações pelo perfil (S21)', () => {
  it('abre pelo perfil, com labels, e volta', async () => {
    await openSettings();
    expectEveryActionAccessible();
    await press(settingsText.back);
    expect(await header(PROFILE)).toBeOnTheScreen();
  });

  it('a chave desligada continua desligada ao reabrir a tela e o app', async () => {
    const storage = createMemoryStorage();
    const view = await openSettings(createTestServices({ storage }));
    expect(toggle(settingsText.sounds)).toBeChecked();
    await fireEvent(toggle(settingsText.sounds), 'valueChange', false);
    expect(toggle(settingsText.sounds)).not.toBeChecked();

    await press(settingsText.back);
    await press(texts.profile.settingsA11y);
    await header(settingsText.title);
    expect(toggle(settingsText.sounds)).not.toBeChecked();
    expect(toggle(settingsText.streakReminder)).toBeChecked();

    await view.unmount();
    await openSettings(createTestServices({ storage }));
    await waitFor(() => expect(toggle(settingsText.sounds)).not.toBeChecked());
  });

  it('"Plano e dicas da IA" abre o plano que o mock manda', async () => {
    await openSettings();
    await press(settingsText.plan);
    expect(await header(texts.plan.title)).toBeOnTheScreen();
    expect(await screen.findByLabelText(texts.plan.current.freemium)).toBeOnTheScreen();
  });

  it('"Sair da conta" avisa o mock, e o próximo aluno não vê os dados de quem saiu', async () => {
    const calls: string[] = [];
    server.events.on('request:start', ({ request }) => {
      calls.push(`${request.method} ${request.url.replace(API_URL, '')}`);
    });
    const services = createTestServices();
    await openSettings(services);
    services.queue
      .getState()
      .setConfirmed({ totalPoints: 999, weekPoints: 999, questionsAnswered: 999 });
    services.queryClient.setQueryData(['block', 'current'], { of: 'quem saiu' });

    await press(settingsText.logout);
    expect(await button('Ir para a tela de entrar')).toBeOnTheScreen();
    expect(calls).toContain('POST /auth/logout');
    expect(services.queryClient.getQueryData(['block', 'current'])).toBeUndefined();
    expect(services.queryClient.getQueryData(ME_KEY)).toBeUndefined();
    expect(services.queue.getState().totals.confirmed.totalPoints).toBe(0);
    server.events.removeAllListeners();
  });

  it('com resposta ainda por enviar, não sai: avisa e guarda a resposta', async () => {
    server.use(http.post(`${API_URL}/answers`, () => HttpResponse.error()));
    const services = createTestServices();
    await openSettings(services);
    services.queue.getState().enqueue(pendingAnswer, 10);

    await press(settingsText.logout);
    expect(await screen.findByRole('alert')).toHaveTextContent(settingsText.logoutPending);
    expect(screen.getByRole('header', { name: settingsText.title })).toBeOnTheScreen();
    expect(services.queue.getState().queue.items).toHaveLength(1);
    expect(services.session.getState().status).toBe('signedIn');
  });
  it('se sair der erro, avisa na tela, fica nas configurações e manda para o reporter', async () => {
    const services = createTestServices();
    await openSettings(services);
    jest.spyOn(services.auth, 'logout').mockRejectedValueOnce(new Error('cofre indisponível'));

    await press(settingsText.logout);
    expect(await screen.findByRole('alert')).toHaveTextContent(settingsText.logoutFailed);
    expect(screen.getByRole('header', { name: settingsText.title })).toBeOnTheScreen();
    expect(services.reporter.report).toHaveBeenCalledWith(expect.any(Error), { where: 'logout' });
  });
});

describe('Notificações pelas configurações (S22)', () => {
  it('abre com o estado vazio, porque o contrato não tem avisos, e volta', async () => {
    await openSettings();
    await press(settingsText.openNotifications);
    expect(await header(settingsText.noNotifications)).toBeOnTheScreen();
    expectEveryActionAccessible();
    await press(settingsText.back);
    expect(await header(settingsText.title)).toBeOnTheScreen();
  });
});
