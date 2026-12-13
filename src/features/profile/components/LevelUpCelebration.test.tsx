import { act, fireEvent, screen } from '@testing-library/react-native';

import { ME_KEY } from '@/api/me';
import type { MeResponse } from '@/domain/schemas';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { LevelUpCelebration } from './LevelUpCelebration';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const TITLE = 'Subiu de nível!';

async function open() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(<LevelUpCelebration />, services);
  await act(async () => {
    await services.queryClient.refetchQueries({ queryKey: ME_KEY });
  });
  return services;
}

/** O servidor confirma um novo nível, como o resgate de missão faz no cache do /me. */
async function reachLevel(services: TestServices, level: number) {
  await act(async () => {
    services.queryClient.setQueryData<MeResponse>(ME_KEY, (old) =>
      old ? { ...old, progress: { ...old.progress, level } } : old,
    );
  });
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Subiu de nível (S13)', () => {
  it('ao abrir, o nível que já existia não anima', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 500;
    await open();
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('o nível novo mostra a roupa liberada e fecha no Continuar', async () => {
    const services = await open();
    await reachLevel(services, 2);
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    expect(screen.getByText('Nível 2')).toBeOnTheScreen();
    expect(screen.getByText('Roupa nova: Boné de estudante')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar jogando' }));
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('ao pular mais de um nível, lista todas as roupas liberadas no caminho', async () => {
    const services = await open();
    await reachLevel(services, 4);
    expect(await screen.findByText('Nível 4')).toBeOnTheScreen();
    expect(screen.getByText('Roupa nova: Boné de estudante')).toBeOnTheScreen();
    expect(screen.getAllByText(/^Roupa nova: /)).toHaveLength(3);
  });

  it('no nível 8, a última roupa fecha a coleção', async () => {
    const services = await open();
    await reachLevel(services, 8);
    expect(await screen.findByText('Roupa nova: Coroa de campeão')).toBeOnTheScreen();
    expect(screen.getByText('Coleção completa!')).toBeOnTheScreen();
  });

  it('depois do nível 8, sobe sem roupa nova', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.xp = 3500; // nível 8
    const services = await open();
    await reachLevel(services, 9);
    expect(await screen.findByText('Nível 9')).toBeOnTheScreen();
    expect(screen.getByText('Você já tem todas as roupas.')).toBeOnTheScreen();
    expect(screen.queryByText(/Roupa nova/)).toBeNull();
  });
});
