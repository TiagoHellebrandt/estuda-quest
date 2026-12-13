import { socialText } from '../../../content/pt-BR.extras';
import { Button } from '../../../ui/Button';

type Props = { name: string; following: boolean; onToggle: (follow: boolean) => void };

// Seguir em azul; Seguindo em branco, e o toque deixa de seguir. O label diz o que o toque faz.
export function FollowButton({ name, following, onToggle }: Props) {
  return (
    <Button
      variant={following ? 'secondary' : 'primary'}
      icon={following ? 'checkmark' : 'person-add'}
      label={following ? socialText.followingButton : socialText.followButton}
      accessibilityLabel={following ? socialText.unfollow(name) : socialText.follow(name)}
      onPress={() => onToggle(!following)}
    />
  );
}
