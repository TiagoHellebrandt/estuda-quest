import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { socialText } from '../../../content/pt-BR.extras';
import type { PublicProfile, StudentSummary } from '../types';
import { FollowListScreen } from './FollowListScreen';
import { PublicProfileScreen } from './PublicProfileScreen';
import { SearchScreen } from './SearchScreen';

// S18 a S20 como nos protótipos Pesquisar, PesquisarVazio, PerfilAluno, Seguindo e SeguindoVazio.

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const wrap = (ui: ReactElement) => (
  <SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>
);
const renderIn = (ui: ReactElement) => render(wrap(ui));

const look = { skinTone: 1, hairStyle: 2, hairColor: 3 };
const ana: StudentSummary = {
  id: 'u1',
  displayName: 'Ana',
  avatar: look,
  level: 4,
  following: false,
};
const bia: StudentSummary = {
  id: 'u2',
  displayName: 'Bia',
  avatar: look,
  level: 2,
  following: true,
};

describe('SearchScreen (S18, Pesquisar e PesquisarVazio)', () => {
  const props = {
    query: '',
    onChangeQuery: jest.fn(),
    status: 'ready' as const,
    results: [] as StudentSummary[],
    onOpenProfile: jest.fn(),
    onToggleFollow: jest.fn(),
    onRetry: jest.fn(),
  };

  it('o campo "Nome ou @apelido" e os exemplos, que preenchem a busca', async () => {
    const onChangeQuery = jest.fn();
    await renderIn(<SearchScreen {...props} onChangeQuery={onChangeQuery} />);
    expect(screen.getByRole('header', { name: 'Pesquisar alunos' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Nome ou apelido')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('Nome ou @apelido')).toBeOnTheScreen();
    expect(screen.getByText('Exemplos:')).toBeOnTheScreen();
    for (const example of ['bia', '@enzo', 'xyz']) {
      await fireEvent.press(screen.getByRole('button', { name: `Buscar ${example}` }));
    }
    expect(onChangeQuery.mock.calls).toEqual([['bia'], ['@enzo'], ['xyz']]);
  });

  it('repassa o que o aluno digita', async () => {
    const onChangeQuery = jest.fn();
    await renderIn(<SearchScreen {...props} onChangeQuery={onChangeQuery} />);
    await fireEvent.changeText(screen.getByLabelText('Nome ou apelido'), 'an');
    expect(onChangeQuery).toHaveBeenCalledWith('an');
  });

  it('busca sem resultado: "0 alunos", "Ninguém com …" e a nota de quem aparece', async () => {
    await renderIn(<SearchScreen {...props} query="joaozinho.ifmt" />);
    expect(screen.getByText('0 alunos')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Ninguém com “joaozinho.ifmt”' })).toBeOnTheScreen();
    expect(screen.getByText('Confira o apelido ou procure pelo nome.')).toBeOnTheScreen();
    expect(
      screen.getByText('Só aparece aqui quem deixou o perfil visível nas configurações.'),
    ).toBeOnTheScreen();
  });

  it('cada resultado mostra nome e nível, abre o perfil e tem Seguir ou Seguindo', async () => {
    const onOpenProfile = jest.fn();
    const onToggleFollow = jest.fn();
    await renderIn(
      <SearchScreen
        {...props}
        query="a"
        results={[ana, bia]}
        onOpenProfile={onOpenProfile}
        onToggleFollow={onToggleFollow}
      />,
    );
    expect(screen.getByText('2 alunos')).toBeOnTheScreen();
    const row = screen.getByRole('button', { name: socialText.openProfile(ana) });
    expect(within(row).getByText('Ana')).toBeOnTheScreen();
    expect(within(row).getByText('Nível 4')).toBeOnTheScreen();
    await fireEvent.press(row);
    expect(onOpenProfile).toHaveBeenCalledWith('u1');

    const follow = screen.getByRole('button', { name: 'Seguir Ana' });
    expect(within(follow).getByText('Seguir')).toBeOnTheScreen();
    const unfollow = screen.getByRole('button', { name: 'Deixar de seguir Bia' });
    expect(within(unfollow).getByText('Seguindo')).toBeOnTheScreen();
    await fireEvent.press(follow);
    await fireEvent.press(unfollow);
    expect(onToggleFollow.mock.calls).toEqual([
      ['u1', true],
      ['u2', false],
    ]);
  });

  it('um resultado só diz "1 aluno"', async () => {
    await renderIn(<SearchScreen {...props} query="ana" results={[ana]} />);
    expect(screen.getByText('1 aluno')).toBeOnTheScreen();
  });

  it('carregando mostra skeleton, e erro deixa tentar de novo', async () => {
    const onRetry = jest.fn();
    const { rerender } = await renderIn(<SearchScreen {...props} query="a" status="loading" />);
    expect(screen.getByLabelText(socialText.searching)).toBeBusy();
    await rerender(wrap(<SearchScreen {...props} query="a" status="error" onRetry={onRetry} />));
    await fireEvent.press(screen.getByRole('button', { name: socialText.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('PublicProfileScreen (S19, PerfilAluno)', () => {
  const profile: PublicProfile = {
    ...ana,
    displayName: 'Bia Souza',
    level: 12,
    weekPoints: 2080,
    streakCurrent: 21,
    achievements: ['FIRST_PERFECT_BLOCK', 'STREAK_7', 'QUESTIONS_100'],
    followers: 128,
    followingCount: 36,
  };
  const base = {
    profile,
    rankPosition: 4,
    onToggleFollow: jest.fn(),
    onOpenFollows: jest.fn(),
  };

  it('o cartão do aluno: personagem, nome, nível, seguidores, seguindo e Seguir', async () => {
    await renderIn(<PublicProfileScreen {...base} />);
    expect(screen.getByRole('header', { name: 'Perfil' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Bia Souza' })).toBeOnTheScreen();
    expect(
      screen.getByRole('image', { name: socialText.characterOf('Bia Souza') }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Nível 12')).toBeOnTheScreen();
    const followers = screen.getByRole('button', { name: socialText.followersCount(128) });
    expect(within(followers).getByText('128')).toBeOnTheScreen();
    expect(within(followers).getByText('seguidores')).toBeOnTheScreen();
    const following = screen.getByRole('button', { name: socialText.followingCount(36) });
    expect(within(following).getByText('36')).toBeOnTheScreen();
    expect(within(following).getByText('seguindo')).toBeOnTheScreen();
    const follow = screen.getByRole('button', { name: 'Seguir Bia Souza' });
    expect(within(follow).getByText('Seguir')).toBeOnTheScreen();
  });

  it('os números: streak, posição no ranking e pontos na semana', async () => {
    await renderIn(<PublicProfileScreen {...base} />);
    expect(screen.getByText('21 dias')).toBeOnTheScreen();
    expect(screen.getByText('Streak')).toBeOnTheScreen();
    expect(screen.getByText('4º')).toBeOnTheScreen();
    expect(screen.getByText('No ranking')).toBeOnTheScreen();
    expect(screen.getByText('2.080')).toBeOnTheScreen();
    expect(screen.getByText('Pontos na semana')).toBeOnTheScreen();
  });

  it('fora do ranking da semana, a posição fica com um traço', async () => {
    await renderIn(<PublicProfileScreen {...base} rankPosition={null} />);
    expect(screen.getByLabelText('Fora do ranking da semana')).toBeOnTheScreen();
    expect(screen.queryByText('4º')).toBeNull();
  });

  it('as conquistas com os nomes do protótipo e a nota de privacidade', async () => {
    await renderIn(
      <PublicProfileScreen
        {...base}
        profile={{ ...profile, achievements: ['FIRST_PERFECT_BLOCK', 'STREAK_7'] }}
      />,
    );
    expect(screen.getByRole('header', { name: 'Conquistas' })).toBeOnTheScreen();
    expect(screen.getByText('Primeiro bloco perfeito')).toBeOnTheScreen();
    expect(screen.getByText('7 dias de streak')).toBeOnTheScreen();
    expect(screen.getByText('100 questões')).toBeOnTheScreen();
    expect(
      screen.getByLabelText(socialText.achievement('FIRST_PERFECT_BLOCK', true)),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText(socialText.achievement('QUESTIONS_100', false))).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Aqui aparecem só o personagem, o nível, o streak, as conquistas e a posição. Respostas, erros, e-mail e escola ficam privados.',
      ),
    ).toBeOnTheScreen();
  });

  it('seguir e deixar de seguir pelo botão, com o nome no label', async () => {
    const onToggleFollow = jest.fn();
    const { rerender } = await renderIn(
      <PublicProfileScreen {...base} onToggleFollow={onToggleFollow} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.follow('Bia Souza') }));
    expect(onToggleFollow).toHaveBeenCalledWith(true);

    await rerender(
      wrap(
        <PublicProfileScreen
          {...base}
          profile={{ ...profile, following: true }}
          onToggleFollow={onToggleFollow}
        />,
      ),
    );
    const unfollow = screen.getByRole('button', { name: socialText.unfollow('Bia Souza') });
    expect(within(unfollow).getByText('Seguindo')).toBeOnTheScreen();
    await fireEvent.press(unfollow);
    expect(onToggleFollow).toHaveBeenLastCalledWith(false);
  });

  it('o próprio aluno não tem o botão de seguir', async () => {
    await renderIn(<PublicProfileScreen {...base} isSelf />);
    expect(screen.queryByRole('button', { name: socialText.follow('Bia Souza') })).toBeNull();
  });

  it('os contadores abrem seguidores e seguindo', async () => {
    const onOpenFollows = jest.fn();
    await renderIn(<PublicProfileScreen {...base} onOpenFollows={onOpenFollows} />);
    await fireEvent.press(screen.getByRole('button', { name: socialText.followersCount(128) }));
    await fireEvent.press(screen.getByRole('button', { name: socialText.followingCount(36) }));
    expect(onOpenFollows.mock.calls).toEqual([['followers'], ['following']]);
  });
});

describe('FollowListScreen (S20, Seguindo e SeguindoVazio)', () => {
  const props = {
    tab: 'followers' as const,
    onChangeTab: jest.fn(),
    people: [ana, bia],
    counts: { followers: 5, following: 3 },
    onOpenProfile: jest.fn(),
    onToggleFollow: jest.fn(),
    onSearch: jest.fn(),
  };

  it('as minhas listas: "Seus amigos", a lupa e as abas com a contagem', async () => {
    const onSearch = jest.fn();
    await renderIn(<FollowListScreen {...props} mine onSearch={onSearch} />);
    expect(screen.getByRole('header', { name: 'Seus amigos' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Seguidores · 5' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Seguindo · 3' })).not.toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Pesquisar alunos' }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('trocar de aba avisa a tela', async () => {
    const onChangeTab = jest.fn();
    await renderIn(<FollowListScreen {...props} mine onChangeTab={onChangeTab} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Seguindo · 3' }));
    expect(onChangeTab).toHaveBeenCalledWith('following');
  });

  it('nos meus seguidores: a explicação, "segue você" e "Seguir de volta"', async () => {
    const onToggleFollow = jest.fn();
    await renderIn(<FollowListScreen {...props} mine onToggleFollow={onToggleFollow} />);
    expect(
      screen.getByText('Quem segue você. Toque em Seguir de volta para seguir também.'),
    ).toBeOnTheScreen();
    const row = screen.getByRole('button', { name: socialText.openProfile(ana) });
    expect(within(row).getByText('Nível 4 · segue você')).toBeOnTheScreen();
    const back = screen.getByRole('button', { name: 'Seguir Ana' });
    expect(within(back).getByText('Seguir de volta')).toBeOnTheScreen();
    await fireEvent.press(back);
    await fireEvent.press(screen.getByRole('button', { name: 'Deixar de seguir Bia' }));
    expect(onToggleFollow.mock.calls).toEqual([
      ['u1', true],
      ['u2', false],
    ]);
  });

  it('as listas de outro aluno: "Seguidores e seguindo", sem "segue você"', async () => {
    await renderIn(<FollowListScreen {...props} />);
    expect(screen.getByRole('header', { name: 'Seguidores e seguindo' })).toBeOnTheScreen();
    expect(screen.queryByText(/segue você/)).toBeNull();
    const follow = screen.getByRole('button', { name: 'Seguir Ana' });
    expect(within(follow).getByText('Seguir')).toBeOnTheScreen();
  });

  it('ainda não sigo ninguém: o cartão vazio leva à busca', async () => {
    const onSearch = jest.fn();
    await renderIn(
      <FollowListScreen
        {...props}
        mine
        tab="following"
        people={[]}
        counts={{ followers: 0, following: 0 }}
        onSearch={onSearch}
      />,
    );
    expect(screen.getByRole('header', { name: 'Você ainda não segue ninguém' })).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Busque seus colegas pelo nome ou @apelido. Quem você segue aparece aqui com o nível e o streak.',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Ninguém segue você ainda. Quando seguirem, aparece em Seguidores.'),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Buscar colegas' }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('ninguém me segue ainda: o cartão vazio da aba Seguidores', async () => {
    await renderIn(
      <FollowListScreen {...props} mine people={[]} counts={{ followers: 0, following: 2 }} />,
    );
    expect(screen.getByRole('header', { name: 'Ninguém segue você ainda' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Buscar colegas' })).toBeOnTheScreen();
  });

  it('lista vazia de outro aluno mostra o vazio da aba, sem falar de você', async () => {
    await renderIn(<FollowListScreen {...props} tab="following" people={[]} />);
    expect(screen.getByRole('header', { name: socialText.noFollowing })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Buscar colegas' })).toBeNull();
  });

  it('carregando mostra skeleton', async () => {
    await renderIn(<FollowListScreen {...props} status="loading" />);
    expect(screen.getByLabelText(socialText.loadingList)).toBeBusy();
  });
});
