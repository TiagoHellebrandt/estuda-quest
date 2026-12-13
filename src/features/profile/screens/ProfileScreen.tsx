import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, ScreenState, Text } from '@/ui';

import { AchievementBadges } from '../components/AchievementBadges';
import { LevelCard } from '../components/LevelCard';
import { OutfitCollection } from '../components/OutfitCollection';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { StreakCard } from '../components/StreakCard';
import { useAchievements } from '../hooks/useAchievements';
import { useLevel } from '../hooks/useLevel';
import { useStreak } from '../hooks/useStreak';

type Props = NativeStackScreenProps<RootStackParams, 'Profile'>;

/** S15 Perfil: streak e streak perdido (R03, S16), nível e roupas (R15) e os selos das conquistas (R04). */
export function ProfileScreen({ navigation }: Props) {
  const achievements = useAchievements();
  const level = useLevel();
  const streak = useStreak();
  const status =
    achievements.data && level.data && streak.query.data
      ? 'ready'
      : achievements.isError || level.isError || streak.query.isError
        ? 'error'
        : 'loading';

  return (
    <Screen scroll>
      <Text variant="title">{texts.profile.title}</Text>
      <Button
        variant="secondary"
        label={texts.profile.search}
        accessibilityLabel={texts.profile.searchA11y}
        onPress={() => navigation.navigate('Search')}
      />
      <Button
        variant="secondary"
        label={texts.profile.follows}
        accessibilityLabel={texts.profile.followsA11y}
        onPress={() => navigation.navigate('Follows', { userId: null, tab: 'followers' })}
      />
      <Button
        variant="secondary"
        label={texts.profile.settings}
        accessibilityLabel={texts.profile.settingsA11y}
        onPress={() => navigation.navigate('Settings')}
      />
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
            void streak.query.refetch();
          },
        }}
      >
        {streak.query.data ? (
          <StreakCard
            current={streak.query.data.current}
            view={streak.query.data.view}
            online={streak.online}
            onRestart={() => navigation.navigate('Block', { afterBlockId: null })}
          />
        ) : null}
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
