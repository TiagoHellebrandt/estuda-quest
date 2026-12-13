import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, ScreenState, Text } from '@/ui';

import { AchievementBadges } from '../components/AchievementBadges';
import { LevelCard } from '../components/LevelCard';
import { OutfitCollection } from '../components/OutfitCollection';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { useAchievements } from '../hooks/useAchievements';
import { useLevel } from '../hooks/useLevel';

type Props = NativeStackScreenProps<RootStackParams, 'Profile'>;

/** S15 Perfil: nível e roupas (R15) e os selos das conquistas (R04). */
export function ProfileScreen({ navigation }: Props) {
  const achievements = useAchievements();
  const level = useLevel();
  const status =
    achievements.data && level.data
      ? 'ready'
      : achievements.isError || level.isError
        ? 'error'
        : 'loading';

  return (
    <Screen scroll>
      <Text variant="title">{texts.profile.title}</Text>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<ProfileSkeleton />}
        error={{
          title: texts.profile.loadError,
          retryLabel: texts.profile.retry,
          onRetry: () => {
            void achievements.refetch();
            void level.refetch();
          },
        }}
      >
        {level.data ? (
          <LevelCard
            level={level.data.level}
            current={level.data.current}
            needed={level.data.needed}
          />
        ) : null}
        {level.data ? <OutfitCollection outfits={level.data.outfits} /> : null}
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
