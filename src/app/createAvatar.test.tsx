import { fireEvent, render, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';

import { REFRESH_TOKEN_KEY } from '@/api/auth';
import { OUTFIT_NAMES } from '@/content/pt-BR';
import { avatarText } from '@/content/pt-BR.extras';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createMemoryStorage } from '@/lib/storage';

import { API_URL, getMock, resetMock } from '../../mock/msw';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { setDeviceOnline } from '../../mock/offline';
import { server } from '../../mock/server';
import { createTestServices, type TestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const MAP = 'Mapa de hoje';

const firstLoginServices = (options: Parameters<typeof createTestServices>[0] = {}) =>
  createTestServices({ ...options, avatarOnFirstLogin: true });

async function signIn(services: TestServices) {
  const view = await render(<AppRoot services={services} />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Ir para a tela de entrar' }));
  await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), DEMO_EMAIL);
  await fireEvent.changeText(screen.getByLabelText('Sua senha'), DEMO_PASSWORD);
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar na conta' }));
  return view;
}

const demoUser = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('Criar avatar no primeiro login (S05)', () => {
  it('o primeiro login abre Criar avatar antes do mapa', async () => {
    await signIn(firstLoginServices());
    expect(await screen.findByRole('header', { name: avatarText.title })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: MAP })).toBeNull();
  });

  it('salvar manda PUT /me/avatar ao mock e segue para o mapa', async () => {
    await signIn(firstLoginServices());
    await screen.findByRole('header', { name: avatarText.title });
    await fireEvent.press(screen.getByRole('button', { name: avatarText.skin(3) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.hairStyle(5) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.hairColor(2) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    expect(await screen.findByRole('header', { name: MAP })).toBeOnTheScreen();
    expect(demoUser().avatar).toEqual({
      skinTone: 2,
      hairStyle: 4,
      hairColor: 1,
      equippedItemIds: [],
    });
  });

  it('as roupas vêm do catálogo com o nível do aluno: no nível 1, todas bloqueadas', async () => {
    await signIn(firstLoginServices());
    await screen.findByRole('header', { name: avatarText.title });
    const cap = screen.getByRole('button', {
      name: avatarText.lockedItem(OUTFIT_NAMES['outfit-1']!, 2),
    });
    expect(cap).toBeDisabled();
  });

  it('com nível 2, a roupa liberada é vestida e salva', async () => {
    demoUser().xp = 200; // nível 2: libera outfit-1
    await signIn(firstLoginServices());
    await screen.findByRole('header', { name: avatarText.title });
    await fireEvent.press(
      await screen.findByRole('button', { name: avatarText.item(OUTFIT_NAMES['outfit-1']!) }),
    );
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    await screen.findByRole('header', { name: MAP });
    expect(demoUser().avatar.equippedItemIds).toEqual(['outfit-1']);
  });

  it('se o servidor recusa, avisa e continua na tela', async () => {
    server.use(
      http.put(`${API_URL}/me/avatar`, () =>
        HttpResponse.json(
          { code: 'ITEM_LOCKED', message: 'Essa roupa ainda está bloqueada', fields: {} },
          { status: 422 },
        ),
      ),
    );
    await signIn(firstLoginServices());
    await screen.findByRole('header', { name: avatarText.title });
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    expect(await screen.findByRole('alert')).toHaveAccessibleName(avatarText.saveError);
    expect(screen.queryByRole('header', { name: MAP })).toBeNull();
  });

  it('depois de salvar, o próximo login no aparelho vai direto ao mapa', async () => {
    const secure = createMemorySecureStorage();
    const storage = createMemoryStorage();
    const first = await signIn(firstLoginServices({ secure, storage }));
    await screen.findByRole('header', { name: avatarText.title });
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    await screen.findByRole('header', { name: MAP });
    await first.unmount();

    await secure.remove(REFRESH_TOKEN_KEY);
    await signIn(firstLoginServices({ secure, storage }));
    expect(await screen.findByRole('header', { name: MAP })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: avatarText.title })).toBeNull();
  });

  it('com a gamificação desligada, Criar avatar não aparece', async () => {
    getMock().flags = { gamification: false };
    await signIn(firstLoginServices());
    expect(
      await screen.findByRole('header', { name: 'Gamificação indisponível' }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: avatarText.title })).toBeNull();
  });
});
