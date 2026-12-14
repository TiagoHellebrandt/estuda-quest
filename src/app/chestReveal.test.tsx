import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { mapText } from '@/content/pt-BR.extras';
import * as motion from '@/ui/useReduceMotion';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { CHEST_REVEAL_WAIT, createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F09-T03 e F13-T04b: o baú do protótipo Carta abre, o aluno pega o pergaminho, ele desenrola e só
// então a questão entra.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const firstStatement = () =>
  getMock().data.blocks.find((b) => b.index === 1)!.questions[0].statement;

async function openChestOne() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await render(<AppRoot services={services} />);
  await fireEvent.press(
    await screen.findByRole('button', { name: mapText.chest(1, 'next') }, CHEST_REVEAL_WAIT),
  );
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

afterEach(() => jest.restoreAllMocks());

describe('Baú que vira questão na abertura do bloco (S07, F09-T03, F13-T04b)', () => {
  it('chegou no baú, abre, pega o pergaminho 1 e ele desenrola antes da questão', async () => {
    await openChestOne();

    expect(
      await screen.findByRole('header', { name: 'Chegou no baú 1' }, CHEST_REVEAL_WAIT),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Tem 5 pergaminhos aqui dentro. Cada um é uma questão de Química.'),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir o baú' }));
    expect(screen.getByRole('header', { name: '5 pergaminhos no baú' })).toBeOnTheScreen();
    expect(screen.queryByText(firstStatement())).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Pegar o pergaminho 1' }));
    expect(screen.getByLabelText('Abrindo o pergaminho')).toBeOnTheScreen();
    expect(screen.queryByText(firstStatement())).toBeNull();

    // sem pular, a questão toma o lugar quando o pergaminho termina de abrir
    expect(await screen.findByText(firstStatement(), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
    expect(screen.queryByLabelText('Abrindo o pergaminho')).toBeNull();
    // tempo real: o personagem anda até o baú no mapa e o pergaminho leva 1,5 s para abrir
  }, 15_000);

  it('com "reduzir movimento", pegar o pergaminho abre a questão direto', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await openChestOne();

    await fireEvent.press(
      await screen.findByRole('button', { name: 'Abrir o baú' }, CHEST_REVEAL_WAIT),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Pegar o pergaminho 1' }));
    expect(await screen.findByText(firstStatement(), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
    await waitFor(() => expect(screen.queryByLabelText('Abrindo o pergaminho')).toBeNull());
  });
});
