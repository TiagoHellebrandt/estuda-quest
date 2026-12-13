import { fireEvent, render, screen } from '@testing-library/react-native';

import { mapText } from '@/content/pt-BR.extras';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { CHEST_REVEAL_WAIT, createTestServices } from '../../test/utils';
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

    expect(await chest(1, 'opened')).toBeDisabled();
    expect(await chest(2, 'opened')).toBeDisabled();
    expect(await chest(3, 'next')).toBeEnabled();
    expect(await chest(4, 'locked')).toBeDisabled();
    expect(screen.getByTestId('map-board', { includeHiddenElements: true })).toBeOnTheScreen();
    // a lista de baús da versão P0 saiu
    expect(screen.queryByRole('button', { name: /^Abrir o baú/ })).toBeNull();
    // os atalhos do mapa continuam
    expect(
      screen.getByRole('button', { name: 'Abrir o meu perfil com as conquistas' }),
    ).toBeOnTheScreen();
  });

  it('tocar no baú liberado leva o personagem até ele e abre o bloco do servidor', async () => {
    await openSignedIn();
    await fireEvent.press(await chest(1, 'next'));
    // o personagem anda, o baú abre e o pergaminho sobe antes da questão (F09-T03)
    expect(await screen.findByText(statement(1), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
  });
});
