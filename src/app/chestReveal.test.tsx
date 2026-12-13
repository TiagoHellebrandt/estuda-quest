import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { mapText } from '@/content/pt-BR.extras';
import * as motion from '@/ui/useReduceMotion';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { CHEST_REVEAL_WAIT, createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F09-T03: o baú do PR #2 (ChestReveal) abre, o pergaminho sobe e só então a questão entra.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
// baú (300 ms) + pergaminho (600 ms), com folga para o personagem andar até o baú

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

describe('Baú que vira questão na abertura do bloco (S07, F09-T03)', () => {
  it('tocar no baú mostra o baú abrindo antes da questão; depois a questão toma o lugar', async () => {
    await openChestOne();

    expect(
      await screen.findByLabelText(mapText.opening(1), {}, CHEST_REVEAL_WAIT),
    ).toBeOnTheScreen();
    expect(screen.queryByText(firstStatement())).toBeNull();

    expect(await screen.findByText(firstStatement(), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
    expect(screen.queryByLabelText(mapText.opening(1))).toBeNull();
  });

  it('com "reduzir movimento", a questão entra direto, sem o baú', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await openChestOne();

    expect(await screen.findByText(firstStatement(), {}, CHEST_REVEAL_WAIT)).toBeOnTheScreen();
    await waitFor(() => expect(screen.queryByLabelText(mapText.opening(1))).toBeNull());
  });
});
