import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, ScreenState, Text } from '@/ui';

import { AchievementBadges } from '../components/AchievementBadges';
import { useAchievements } from '../hooks/useAchievements';

type Props = NativeStackScreenProps<RootStackParams, 'Profile'>;

/** S15 Perfil, por enquanto com os selos das conquistas (R04). Nível e roupas vêm depois. */
export function ProfileScreen({ navigation }: Props) {
  const achievements = useAchievements();
  const status = achievements.data ? 'ready' : achievements.isError ? 'error' : 'loading';

  return (
    <Screen scroll>
      <Text variant="title">{texts.profile.title}</Text>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        error={{
          title: texts.profile.loadError,
          retryLabel: texts.profile.retry,
          onRetry: () => void achievements.refetch(),
        }}
      >
        {achievements.data ? <AchievementBadges unlocked={achievements.data} /> : null}
      </ScreenState>
      <Button
        variant="secondary"
        label={texts.profile.back}
        accessibilityLabel={texts.profile.backA11y}
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}
