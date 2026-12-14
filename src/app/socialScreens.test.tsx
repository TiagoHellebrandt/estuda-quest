import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';

import { texts } from '@/content/pt-BR';
import { socialText } from '@/content/pt-BR.extras';
import { levelFromXp } from '@/domain/level';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { API_URL, getMock, resetMock } from '../../mock/msw';
import { server } from '../../mock/server';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// R16: pesquisa (S18), perfil de outro aluno (S19) e seguidores (S20), pela navegação real.

// O topo do perfil tem o nome do aluno de demonstração (PerfilNovo.dc.html).
const PROFILE = 'Você';
const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const button = (name: string) => screen.findByRole('button', { name });
const header = (name: string) => screen.findByRole('header', { name });
const tab = async (name: RegExp) => fireEvent.press(await screen.findByRole('tab', { name }));
const press = async (name: string) => fireEvent.press(await button(name));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);

const me = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

/** Um aluno do mock com apelido único, para a busca achar só ele. */
function zuleica() {
  const user = getMock().db.findUserByEmail('aluno1@estudaquest.test')!;
  user.displayName = 'Zuleica';
  return user;
}

const rowOf = (user: { displayName: string; xp: number }) =>
  socialText.openProfile({ displayName: user.displayName, level: levelFromXp(user.xp) });

async function openProfile() {
  await render(<AppRoot services={createTestServices()} />);
  await press('Já tenho conta');
  await header('Que bom te ver de novo');
  await type('Seu e-mail', DEMO_EMAIL);
  await type('Sua senha', DEMO_PASSWORD);
  await press('Entrar na conta');
  await header('Mapa de hoje');
  await fireEvent.press(await screen.findByRole('tab', { name: texts.tabs.profile }));
  await header(PROFILE);
}

// A pesquisa abre pela lupa do Ranking (Ranking.dc.html); o perfil não tem mais o botão.
async function search(text: string) {
  await fireEvent.press(await screen.findByRole('tab', { name: texts.tabs.ranking }));
  await header(texts.ranking.title);
  await press(socialText.searchTitle);
  await header(socialText.searchTitle);
  await type(socialText.searchLabel, text);
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Pesquisar alunos (S18)', () => {
  it('busca sem resultado mostra o estado vazio, e volta ao ranking', async () => {
    await openProfile();
    await search('xyzxyz');
    expect(await header('Ninguém com “xyzxyz”')).toBeOnTheScreen();
    expect(screen.getByText('0 alunos')).toBeOnTheScreen();
    expectEveryActionAccessible();
    await press(socialText.back);
    expect(await header(texts.ranking.title)).toBeOnTheScreen();
  });

  it('erro do servidor deixa tentar de novo', async () => {
    const user = zuleica();
    let failures = 1;
    server.use(
      http.get(`${API_URL}/users`, () => {
        if (failures-- > 0) return HttpResponse.json({}, { status: 500 });
        return undefined;
      }),
    );
    await openProfile();
    await search('zulei');
    expect(await header(socialText.errorTitle)).toBeOnTheScreen();
    await press(socialText.retry);
    expect(await button(rowOf(user))).toBeOnTheScreen();
  });
});

describe('Perfil de outro aluno e seguidores (S19, S20)', () => {
  it('seguir pelo perfil grava no mock, e as listas mostram quem segue quem', async () => {
    const user = zuleica();
    await openProfile();
    await search('zulei');
    await press(rowOf(user));
    expect(await header('Zuleica')).toBeOnTheScreen();
    expectEveryActionAccessible();

    await press(socialText.follow('Zuleica'));
    expect(await button(socialText.unfollow('Zuleica'))).toBeOnTheScreen();
    await waitFor(() => expect(me().following.has(user.id)).toBe(true));
    expect(await button(socialText.followersCount(1))).toBeOnTheScreen();

    await press(socialText.followersCount(1));
    // na lista, o próprio aluno aparece sem o botão de seguir a si mesmo
    expect(await button(rowOf(me()))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: socialText.follow('Você') })).toBeNull();
    expectEveryActionAccessible();

    // o meu perfil, aberto pela lista, também não tem o botão
    await press(rowOf(me()));
    expect(await header('Você')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: socialText.follow('Você') })).toBeNull();
    await press(socialText.back);

    await tab(/^Seguindo · /);
    expect(await header(socialText.noFollowing)).toBeOnTheScreen();
  });

  it('a busca já segue pelo botão da linha, como no protótipo Pesquisar', async () => {
    const user = zuleica();
    await openProfile();
    await search('zulei');
    await press('Seguir Zuleica');
    expect(await button('Deixar de seguir Zuleica')).toBeOnTheScreen();
    await waitFor(() => expect(me().following.has(user.id)).toBe(true));
  });

  it('o perfil de outro aluno mostra o streak e a posição dele no ranking da semana', async () => {
    const user = zuleica();
    user.activeDays = new Set(['2026-12-10', '2026-12-11', '2026-12-12']);
    user.weekPoints = 99_999; // o primeiro da semana
    await openProfile();
    await search('zulei');
    await press(rowOf(user));
    expect(await header('Zuleica')).toBeOnTheScreen();
    expect(await screen.findByText('3 dias')).toBeOnTheScreen();
    expect(await screen.findByText('1º')).toBeOnTheScreen();
  });

  it('a minha lista abre pelo perfil; deixar de seguir tira o aluno de "Seguindo"', async () => {
    const user = zuleica();
    me().following.add(user.id);
    await openProfile();
    await press('Ver os seus 0 seguidores');
    expect(await header('Seus amigos')).toBeOnTheScreen();
    expect(await header('Ninguém segue você ainda')).toBeOnTheScreen();

    await tab(/^Seguindo · 1/);
    await press(socialText.unfollow('Zuleica'));
    expect(await header('Você ainda não segue ninguém')).toBeOnTheScreen();
    expect(me().following.has(user.id)).toBe(false);
    await press(socialText.back);
    expect(await header(PROFILE)).toBeOnTheScreen();
  });

  it('"Buscar colegas" e a lupa de "Seus amigos" abrem a pesquisa', async () => {
    await openProfile();
    await press('Ver os seus 0 seguidores');
    await press('Buscar colegas');
    expect(await header(socialText.searchTitle)).toBeOnTheScreen();
    await press(socialText.back);
    await press(socialText.searchTitle);
    expect(await header(socialText.searchTitle)).toBeOnTheScreen();
  });

  it('se o servidor recusa, o botão volta e um aviso aparece', async () => {
    const user = zuleica();
    server.use(
      http.put(`${API_URL}/users/:id/follow`, () => HttpResponse.json({}, { status: 500 })),
    );
    await openProfile();
    await search('zulei');
    await press(rowOf(user));
    await press(socialText.follow('Zuleica'));
    expect(await screen.findByRole('alert')).toHaveTextContent(socialText.followError);
    expect(await button(socialText.follow('Zuleica'))).toBeOnTheScreen();
    expect(me().following.has(user.id)).toBe(false);
  });
});
