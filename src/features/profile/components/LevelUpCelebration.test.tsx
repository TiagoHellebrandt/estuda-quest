import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { ME_KEY } from '@/api/me';
import { OUTFITS, unlockedItems, xpForLevel } from '@/domain/level';
import type { MeResponse } from '@/domain/schemas';
import * as motion from '@/ui/useReduceMotion';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { LevelUpCelebration } from './LevelUpCelebration';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const TITLE = 'VOCÊ SUBIU DE NÍVEL';

const demo = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

async function open(onMissions = jest.fn()) {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(<LevelUpCelebration onMissions={onMissions} />, services);
  await act(async () => {
    await services.queryClient.refetchQueries({ queryKey: ME_KEY });
  });
  return services;
}

/** O servidor confirma um novo nível (XP no começo dele), como o resgate de missão faz no /me. */
async function reachLevel(services: TestServices, level: number, extraXp = 0) {
  const xp = xpForLevel(level) + extraXp;
  demo().xp = xp;
  await act(async () => {
    services.queryClient.setQueryData<MeResponse>(ME_KEY, (old) =>
      old
        ? {
            ...old,
            progress: {
              ...old.progress,
              xp,
              level,
              unlockedItemIds: unlockedItems(level, OUTFITS),
            },
          }
        : old,
    );
  });
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Subiu de nível (S13, SubiuNivel.dc.html)', () => {
  it('ao abrir, o nível que já existia não anima', async () => {
    demo().xp = 500;
    await open();
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('quando o /me some (saiu da conta), o próximo aluno não vê a subida do nível dele', async () => {
    demo().xp = xpForLevel(2);
    const services = await open();
    await waitFor(() =>
      expect(services.queryClient.getQueryData<MeResponse>(ME_KEY)?.progress.level).toBe(2),
    );
    demo().xp = xpForLevel(6);
    await act(async () => {
      await services.queryClient.resetQueries({ queryKey: ME_KEY });
    });
    await waitFor(() =>
      expect(services.queryClient.getQueryData<MeResponse>(ME_KEY)?.progress.level).toBe(6),
    );
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('tela cheia com o nível, a roupa ganha, a coleção e a próxima roupa em sombra', async () => {
    demo().xp = xpForLevel(4);
    const services = await open();
    await reachLevel(services, 5);
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    expect(screen.getByText('Nível 5')).toBeOnTheScreen();
    expect(
      screen.getByRole('image', { name: 'Seu personagem com tênis laranja' }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Você ganhou: tênis laranja' })).toBeOnTheScreen();
    expect(screen.getByText('Coleção: 4 de 7 roupas')).toBeOnTheScreen();
    expect(screen.getByText('Próxima roupa no nível 6')).toBeOnTheScreen();
    expect(screen.getByText('Faltam 600 XP. Até lá, só a sombra.')).toBeOnTheScreen();
    expect(screen.getByTestId('outfit-art-6')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Vestir agora' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Voltar às missões' })).toBeOnTheScreen();
    const hidden = { includeHiddenElements: true };
    expect(screen.getByTestId('level-up-rays', hidden)).toBeOnTheScreen();
    expect(screen.getAllByTestId('level-up-confetti', hidden)).toHaveLength(14);
  });

  it('o XP que falta sai do XP que o servidor mandou', async () => {
    demo().xp = xpForLevel(4);
    const services = await open();
    await reachLevel(services, 5, 150);
    expect(await screen.findByText('Faltam 450 XP. Até lá, só a sombra.')).toBeOnTheScreen();
  });

  it('ao pular mais de um nível, diz todas as roupas ganhas no caminho', async () => {
    const services = await open();
    await reachLevel(services, 4);
    expect(await screen.findByText('Nível 4')).toBeOnTheScreen();
    expect(
      screen.getByText('Você ganhou: boné azul, bolsa de explorador e óculos de proteção'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Coleção: 3 de 7 roupas')).toBeOnTheScreen();
  });

  it('Voltar às missões fecha e leva às missões', async () => {
    const onMissions = jest.fn();
    const services = await open(onMissions);
    await reachLevel(services, 2);
    await fireEvent.press(await screen.findByRole('button', { name: 'Voltar às missões' }));
    expect(onMissions).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('Vestir agora veste a roupa nova pelo servidor e fecha', async () => {
    const services = await open();
    await reachLevel(services, 2);
    await fireEvent.press(await screen.findByRole('button', { name: 'Vestir agora' }));
    await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
    expect(demo().avatar.equippedItemIds).toEqual(['outfit-1']);
    const me = services.queryClient.getQueryData<MeResponse>(ME_KEY);
    expect(me?.user.avatar.equippedItemIds).toEqual(['outfit-1']);
  });

  it('se o servidor recusa a roupa, avisa e a tela continua aberta', async () => {
    const services = await open();
    await reachLevel(services, 2);
    demo().xp = 0; // no servidor, a roupa ainda está bloqueada: PUT /me/avatar devolve 422
    await fireEvent.press(await screen.findByRole('button', { name: 'Vestir agora' }));
    expect(await screen.findByText('Não deu para vestir agora. Tente de novo.')).toBeOnTheScreen();
    expect(screen.getByText(TITLE)).toBeOnTheScreen();
    expect(demo().avatar.equippedItemIds).toEqual([]);
  });

  it('com reduzir movimento, sem raios girando nem confete', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const services = await open();
    await reachLevel(services, 2);
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    const hidden = { includeHiddenElements: true };
    expect(screen.getByTestId('level-up-rays', hidden)).toBeOnTheScreen();
    expect(screen.queryAllByTestId('level-up-confetti', hidden)).toHaveLength(0);
  });
});

describe('Coleção completa (S13, SubiuNivelMax.dc.html)', () => {
  it('no nível 8, a coroa fecha a coleção e mostra as 7 roupas', async () => {
    demo().xp = xpForLevel(7);
    const services = await open();
    await reachLevel(services, 8);
    expect(await screen.findByText('Você ganhou: coroa de papel')).toBeOnTheScreen();
    expect(screen.getByText('Coleção: 7 de 7 roupas')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Você tem todas as roupas. O nível continua subindo e mostra até onde você chegou.',
      ),
    ).toBeOnTheScreen();
    for (const level of [2, 3, 4, 5, 6, 7, 8]) {
      expect(screen.getByTestId(`outfit-art-${level}`)).toBeOnTheScreen();
    }
    expect(screen.queryByText(/Próxima roupa/)).toBeNull();
  });

  it('depois do nível 8, sobe sem roupa nova: Coleção completa', async () => {
    demo().xp = xpForLevel(8);
    const services = await open();
    await reachLevel(services, 9);
    expect(await screen.findByText('Nível 9')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Coleção completa' })).toBeOnTheScreen();
    expect(screen.getByText('Coleção: 7 de 7 roupas')).toBeOnTheScreen();
    expect(screen.queryByText(/Você ganhou/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Vestir agora' })).toBeOnTheScreen();
  });
});
