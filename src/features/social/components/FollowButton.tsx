import { socialText } from '@/content/pt-BR.extras';
import { useTheme } from '@/theme';
import { Button } from '@/ui';

type Props = {
  name: string;
  following: boolean;
  onToggle: (follow: boolean) => void;
  /** 'row': a pílula da linha de aluno (.fol); 'profile': o botão grande do perfil, com contorno. */
  size?: 'row' | 'profile';
  /** Nos meus seguidores, quem eu ainda não sigo ganha "Seguir de volta" (Seguindo.dc.html). */
  followBack?: boolean;
};

// Seguir em azul; Seguindo em branco, e o toque deixa de seguir. O label diz o que o toque faz.
export function FollowButton({
  name,
  following,
  onToggle,
  size = 'row',
  followBack = false,
}: Props) {
  const theme = useTheme();
  const row = size === 'row';
  const label = following
    ? socialText.followingButton
    : followBack
      ? socialText.followBackButton
      : socialText.followButton;
  return (
    <Button
      variant={
        row ? (following ? 'following' : 'follow') : following ? 'followingGame' : 'followGame'
      }
      label={label}
      accessibilityLabel={following ? socialText.unfollow(name) : socialText.follow(name)}
      hitHeight={row ? theme.size.followHeight : undefined}
      onPress={() => onToggle(!following)}
    />
  );
}
