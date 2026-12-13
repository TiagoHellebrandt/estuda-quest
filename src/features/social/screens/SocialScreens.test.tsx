import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { socialText } from '../../../content/pt-BR.extras';
import type { PublicProfile, StudentSummary } from '../types';
import { FollowListScreen } from './FollowListScreen';
import { PublicProfileScreen } from './PublicProfileScreen';
import { SearchScreen } from './SearchScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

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

describe('SearchScreen (S18)', () => {
  const props = {
    query: '',
    onChangeQuery: jest.fn(),
    status: 'ready' as const,
    results: [] as StudentSummary[],
    onOpenProfile: jest.fn(),
    onRetry: jest.fn(),
  };

  it('sem busca, explica que dá para buscar pelo apelido', async () => {
    await renderIn(<SearchScreen {...props} />);
    expect(screen.getByLabelText(socialText.searchLabel)).toBeOnTheScreen();
    expect(screen.getByText(socialText.searchHint)).toBeOnTheScreen();
  });

  it('busca vazia mostra o estado vazio', async () => {
    await renderIn(<SearchScreen {...props} query="zzz" />);
    expect(screen.getByRole('header', { name: socialText.noResults })).toBeOnTheScreen();
  });

  it('repassa o que o aluno digita', async () => {
    const onChangeQuery = jest.fn();
    await renderIn(<SearchScreen {...props} onChangeQuery={onChangeQuery} />);
    await fireEvent.changeText(screen.getByLabelText(socialText.searchLabel), 'an');
    expect(onChangeQuery).toHaveBeenCalledWith('an');
  });

  it('cada resultado abre o perfil do aluno', async () => {
    const onOpenProfile = jest.fn();
    await renderIn(
      <SearchScreen {...props} query="a" results={[ana, bia]} onOpenProfile={onOpenProfile} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.openProfile(ana) }));
    expect(onOpenProfile).toHaveBeenCalledWith('u1');
  });

  it('carregando mostra skeleton, e erro deixa tentar de novo', async () => {
    const onRetry = jest.fn();
    const { rerender } = await renderIn(<SearchScreen {...props} query="a" status="loading" />);
    expect(screen.getByLabelText(socialText.searching)).toBeBusy();
    await rerender(
      <SafeAreaProvider initialMetrics={metrics}>
        <SearchScreen {...props} query="a" status="error" onRetry={onRetry} />
      </SafeAreaProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('PublicProfileScreen (S19)', () => {
  const profile: PublicProfile = {
    ...ana,
    weekPoints: 1240,
    achievements: ['FIRST_PERFECT_BLOCK'],
    followers: 3,
    followingCount: 5,
  };

  it('mostra só apelido, personagem, nível, pontos e selos', async () => {
    await renderIn(
      <PublicProfileScreen
        profile={profile}
        onToggleFollow={jest.fn()}
        onOpenFollows={jest.fn()}
      />,
    );
    expect(screen.getByRole('header', { name: 'Ana' })).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: socialText.characterOf('Ana') })).toBeOnTheScreen();
    expect(screen.getByLabelText(socialText.level(4))).toBeOnTheScreen();
    expect(screen.getByLabelText(socialText.weekPoints('1.240'))).toBeOnTheScreen();
    expect(
      screen.getByLabelText(socialText.achievement('FIRST_PERFECT_BLOCK', true)),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText(socialText.achievement('STREAK_7', false))).toBeOnTheScreen();
  });

  it('seguir e deixar de seguir pelo botão, com o nome no label', async () => {
    const onToggleFollow = jest.fn();
    const { rerender } = await renderIn(
      <PublicProfileScreen
        profile={profile}
        onToggleFollow={onToggleFollow}
        onOpenFollows={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.follow('Ana') }));
    expect(onToggleFollow).toHaveBeenCalledWith(true);

    await rerender(
      <SafeAreaProvider initialMetrics={metrics}>
        <PublicProfileScreen
          profile={{ ...profile, following: true }}
          onToggleFollow={onToggleFollow}
          onOpenFollows={jest.fn()}
        />
      </SafeAreaProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.unfollow('Ana') }));
    expect(onToggleFollow).toHaveBeenLastCalledWith(false);
  });

  it('os contadores abrem seguidores e seguindo', async () => {
    const onOpenFollows = jest.fn();
    await renderIn(
      <PublicProfileScreen
        profile={profile}
        onToggleFollow={jest.fn()}
        onOpenFollows={onOpenFollows}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: socialText.followersCount(3) }));
    await fireEvent.press(screen.getByRole('button', { name: socialText.followingCount(5) }));
    expect(onOpenFollows.mock.calls).toEqual([['followers'], ['following']]);
  });
});

describe('FollowListScreen (S20)', () => {
  const props = {
    tab: 'followers' as const,
    onChangeTab: jest.fn(),
    people: [ana, bia],
    onOpenProfile: jest.fn(),
    onToggleFollow: jest.fn(),
  };

  it('duas abas, com a atual selecionada', async () => {
    await renderIn(<FollowListScreen {...props} />);
    expect(screen.getByRole('button', { name: socialText.followersTab })).toBeSelected();
    expect(screen.getByRole('button', { name: socialText.followingTab })).not.toBeSelected();
  });

  it('trocar de aba avisa a tela', async () => {
    const onChangeTab = jest.fn();
    await renderIn(<FollowListScreen {...props} onChangeTab={onChangeTab} />);
    await fireEvent.press(screen.getByRole('button', { name: socialText.followingTab }));
    expect(onChangeTab).toHaveBeenCalledWith('following');
  });

  it('cada aluno tem o botão de seguir de acordo com o estado', async () => {
    const onToggleFollow = jest.fn();
    await renderIn(<FollowListScreen {...props} onToggleFollow={onToggleFollow} />);
    await fireEvent.press(screen.getByRole('button', { name: socialText.follow('Ana') }));
    await fireEvent.press(screen.getByRole('button', { name: socialText.unfollow('Bia') }));
    expect(onToggleFollow.mock.calls).toEqual([
      ['u1', true],
      ['u2', false],
    ]);
  });

  it('lista vazia mostra o estado vazio da aba', async () => {
    await renderIn(<FollowListScreen {...props} tab="following" people={[]} />);
    expect(screen.getByRole('header', { name: socialText.noFollowing })).toBeOnTheScreen();
  });
});
