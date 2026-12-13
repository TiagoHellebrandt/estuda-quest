import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { GameHeader, Screen, ScreenState } from '@/ui';

import { AchievementBadges } from '../components/AchievementBadges';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { useAchievements } from '../hooks/useAchievements';

type Props = NativeStackScreenProps<RootStackParams, 'Achievements'>;

/** S11 A aba Conquistas: os selos que o aluno já liberou e os que faltam (R04). */
export function AchievementsScreen({ navigation }: Props) {
  const achievements = useAchievements();
  const status = achievements.data ? 'ready' : achievements.isError ? 'error' : 'loading';

  return (
    <Screen
      scroll
      header={
        <GameHeader
          title={texts.achievements.title}
          back={{
            accessibilityLabel: texts.header.backToProfile,
            onPress: () => navigation.navigate('Profile'),
          }}
        />
      }
    >
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<ProfileSkeleton />}
        error={{
          title: texts.achievements.loadError,
          retryLabel: texts.achievements.retry,
          onRetry: () => void achievements.refetch(),
        }}
      >
        {achievements.data ? (
          <AchievementBadges unlocked={achievements.data} titled={false} />
        ) : null}
      </ScreenState>
    </Screen>
  );
}
