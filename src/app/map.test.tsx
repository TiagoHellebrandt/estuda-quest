import { fireEvent, render, screen } from '@testing-library/react-native';

import { mapText } from '@/content/pt-BR.extras';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { CHEST_REVEAL_WAIT, createTestServices, takeFirstScroll } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F09-T02: o mapa top-down do PR #2 no lugar da lista de baús, com o blocksCompleted do servidor.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const student = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;
const statement = (index: number) =>
  getMock().data.blocks.find((b) => b.index === index)!.questions[0].statement;
const chest = (index: number, state: 'opened' | 'next' | 'locked') =>
  screen.findByRole('button', { name: mapText.chest(index, state) });

async function openSignedIn() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await render(<AppRoot services={services} />);
  expect(await screen.findByRole('header', { name: mapText.title })).toBeOnTheScreen();
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

describe('Mapa do dia com toque para andar (S06, F09)', () => {
  it('abre pela navegação real com o tabuleiro e os baús do blocksCompleted do servidor', async () => {
    student().blocksCompleted = 2;
    await openSignedIn();

    expect(await chest(1, 'opened')).toBeOnTheScreen();
    expect(await chest(2, 'opened')).toBeOnTheScreen();
    expect(await chest(3, 'next')).toBeOnTheScreen();
    expect(await chest(4, 'locked')).toBeOnTheScreen();
    expect(await chest(5, 'locked')).toBeOnTheScreen();
    expect(screen.getByTestId('map-board', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('AGORA', { includeHiddenElements: true })).toBeOnTheScreen();
    // a lista de baús da versão P0 e a lista "Baús" embaixo do mapa saíram
    expect(screen.queryByRole('button', { name: /^Abrir o baú/ })).toBeNull();
    expect(screen.queryByText(mapText.chestsTitle)).toBeNull();
    // os outros destinos ficam na barra de abas
    expect(screen.getByRole('tab', { name: 'Perfil' })).toBeOnTheScreen();
  });

  it('o cartão "Missões de hoje" mostra as missões do dia e leva à aba Missões', async () => {
    await openSignedIn();
    const card = await screen.findByRole('button', { name: /^Missões de hoje/ });
    expect(await screen.findByText(/^· \d de 3$/)).toBeOnTheScreen();
    await fireEvent.press(card);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ver missões e recompensas' }));
    expect(await screen.findByRole('header', { name: 'Missões do dia' })).toBeOnTheScreen();
  });

  it('tocar no baú liberado leva o personagem até ele e abre o bloco do servidor', async () => {
    await openSignedIn();
    await fireEvent.press(await chest(1, 'next'));
    // o personagem anda, o baú abre e o pergaminho sobe antes da questão (F09-T03, F13-T04b)
    await takeFirstScroll();
    expect(await screen.findByText(statement(1), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
  }, 15_000); // anda e abre o baú em tempo real (~2,5 s sozinho): sob carga e com --coverage passa dos 5 s padrão
});
