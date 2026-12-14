import { fireEvent, render, screen } from '@testing-library/react-native';

import { texts } from '@/content/pt-BR';
import { settingsText, socialText } from '@/content/pt-BR.extras';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F13-T01: o cabeçalho do jogo e a barra de cinco abas, como em Trilha.png e Missoes.png.

// O topo do perfil tem o nome do aluno de demonstração (PerfilNovo.dc.html).
const PROFILE = 'Você';
const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const header = (name: string) => screen.findByRole('header', { name });
const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const openTab = async (name: string) => fireEvent.press(await screen.findByRole('tab', { name }));
const tabNames = () =>
  screen.queryAllByRole('tab').map((tab) => tab.props.accessibilityLabel as string);

async function openSignedIn() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await render(<AppRoot services={services} />);
  return services;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
  const student = getMock().db.findUserByEmail(DEMO_EMAIL)!;
  student.totalPoints = 1240;
  student.questionsAnswered = 40;
  student.activeDays = new Set(['2026-12-11', '2026-12-12']);
});

describe('Barra de abas (F13-T01)', () => {
  it('tem Missões, Ranking, Mapa, Conquistas e Perfil, nesta ordem, com o Mapa ativo', async () => {
    await openSignedIn();
    expect(await header('Mapa de hoje')).toBeOnTheScreen();

    expect(tabNames()).toEqual(['Missões', 'Ranking', 'Mapa', 'Conquistas', 'Perfil']);
    expect(screen.getByRole('tab', { name: 'Mapa' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Ranking' })).not.toBeSelected();
    for (const name of tabNames()) expect(screen.getByText(name)).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('o Mapa não tem mais os três botões de atalho', async () => {
    await openSignedIn();
    await header('Mapa de hoje');

    for (const name of ['Ver meu perfil', 'Ver ranking', 'Missões do dia']) {
      expect(screen.queryByText(name)).toBeNull();
    }
  });

  it('cada aba abre a sua tela, sem o botão "Voltar" no fim', async () => {
    await openSignedIn();
    await header('Mapa de hoje');

    await openTab('Ranking');
    expect(await header(texts.ranking.title)).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Ranking' })).toBeSelected();
    expect(screen.queryByText('Voltar')).toBeNull();

    await openTab('Perfil');
    expect(await header(PROFILE)).toBeOnTheScreen();
    expect(screen.queryByText('Voltar')).toBeNull();

    await openTab('Missões');
    expect(await header(texts.missions.title)).toBeOnTheScreen();
    expect(screen.queryByText('Voltar')).toBeNull();

    await openTab('Mapa');
    expect(await header('Mapa de hoje')).toBeOnTheScreen();
  });

  it('a aba Conquistas abre a lista de conquistas, com a seta que volta ao perfil', async () => {
    await openSignedIn();
    await header('Mapa de hoje');

    await openTab('Conquistas');
    expect(await header(texts.achievements.title)).toBeOnTheScreen();
    // o aluno de demonstração tem 2 dias de streak: a conquista começada é um cartão com detalhes
    expect(
      await screen.findByRole('button', {
        name: `${texts.achievements.lockedA11y(texts.achievements.names.STREAK_7)}. 2 de 7 dias. Faltam 5.`,
      }),
    ).toBeOnTheScreen();
    expectEveryActionAccessible();

    await press('Voltar para o perfil');
    expect(await header(PROFILE)).toBeOnTheScreen();
  });

  it('com a gamificação desligada, não há barra de abas', async () => {
    getMock().flags = { gamification: false };
    await openSignedIn();
    expect(
      await screen.findByRole('button', { name: texts.gamificationUnavailable.retryA11y }),
    ).toBeOnTheScreen();
    expect(tabNames()).toEqual([]);
  });
});

describe('Cabeçalho do jogo (F13-T01)', () => {
  it('no Mapa: título, sino, streak e pontos com os valores do servidor', async () => {
    await openSignedIn();
    await header('Mapa de hoje');

    expect(await screen.findByLabelText('Streak de 2 dias')).toBeOnTheScreen();
    expect(screen.getByLabelText(texts.points.a11y('1.240'))).toBeOnTheScreen();

    await press('Notificações');
    expect(await header(settingsText.notificationsTitle)).toBeOnTheScreen();
    await press(settingsText.back);
    expect(await header('Mapa de hoje')).toBeOnTheScreen();
  });

  it('nas Missões: seta para o mapa, streak e pontos, sem sino', async () => {
    await openSignedIn();
    await header('Mapa de hoje');
    await openTab('Missões');
    await header(texts.missions.title);

    expect(await screen.findByLabelText('Streak de 2 dias')).toBeOnTheScreen();
    expect(screen.getByLabelText(texts.points.a11y('1.240'))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Notificações' })).toBeNull();

    await press('Voltar para o mapa');
    expect(await header('Mapa de hoje')).toBeOnTheScreen();
  });

  it('no Ranking: o título e a lupa que abre a pesquisa, por cima das abas e com a seta', async () => {
    await openSignedIn();
    await header('Mapa de hoje');
    await openTab('Ranking');
    await header(texts.ranking.title);

    await press(socialText.searchTitle);
    expect(await header(socialText.searchTitle)).toBeOnTheScreen();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(screen.queryByText('Voltar')).toBeNull();

    await press(socialText.back);
    expect(await header(texts.ranking.title)).toBeOnTheScreen();
  });

  it('as telas por cima das abas voltam pela seta do cabeçalho, não por um botão no fim', async () => {
    await openSignedIn();
    await header('Mapa de hoje');
    await openTab('Perfil');
    await header(PROFILE);

    await press(texts.profile.settingsA11y);
    await header(settingsText.title);
    expect(screen.queryByText('Voltar')).toBeNull();
    expectEveryActionAccessible();

    await press(settingsText.plan);
    await header(texts.plan.title);
    expect(screen.queryByText(texts.plan.close)).toBeNull();
    await press(texts.plan.closeA11y);
    expect(await header(settingsText.title)).toBeOnTheScreen();
  });
});
