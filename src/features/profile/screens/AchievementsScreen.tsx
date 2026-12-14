import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { AchievementCode } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { makeStyles } from '@/theme';
import { Button, Card, GameHeader, Screen, ScreenState, Text } from '@/ui';

import { AchievementCard } from '../components/AchievementCard';
import { AchievementDetails } from '../components/AchievementDetails';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { useAchievements } from '../hooks/useAchievements';

type Props = NativeStackScreenProps<RootStackParams, 'Achievements'>;

/**
 * S11 A aba Conquistas, como em ConquistasNovo.dc.html (nenhuma ainda) e Conquistas.dc.html: o
 * cartão "N/3" com o texto, um cartão por conquista e, para o aluno novo, "Abrir o primeiro baú".
 * Tudo do GET /me (R04); tocar numa liberada ou começada abre os detalhes.
 */
export function AchievementsScreen({ navigation }: Props) {
  const styles = useStyles();
  const achievements = useAchievements();
  const [open, setOpen] = useState<AchievementCode | null>(null);
  const data = achievements.data;
  const status = data ? 'ready' : achievements.isError ? 'error' : 'loading';
  const t = texts.achievements;

  return (
    <Screen
      scroll
      density="game"
      header={
        <GameHeader
          title={t.title}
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
          title: t.loadError,
          retryLabel: t.retry,
          onRetry: () => void achievements.refetch(),
        }}
      >
        {data ? (
          <View style={styles.body}>
            <Card variant="panel" style={styles.summary}>
              <View
                accessible
                accessibilityLabel={t.countA11y(data.unlocked, data.total)}
                style={styles.count}
              >
                <Text variant="achievementCount">{String(data.unlocked)}</Text>
                <Text variant="achievementTotal" color="textSecondary">
                  {t.total(data.total)}
                </Text>
              </View>
              <Text variant="step" color="textSecondary" style={styles.summaryText}>
                {data.unlocked === 0 ? t.noneYet : t.someYet}
              </Text>
            </Card>
            <View style={styles.list}>
              {data.cards.map((card) => (
                <AchievementCard key={card.code} card={card} onPress={() => setOpen(card.code)} />
              ))}
            </View>
            {data.firstChest ? (
              <Button
                variant="primaryGame"
                tall
                label={texts.profile.firstChest}
                accessibilityLabel={texts.profile.firstChest}
                onPress={() => navigation.navigate('Map')}
              />
            ) : null}
            <AchievementDetails
              card={data.cards.find((card) => card.code === open) ?? null}
              onClose={() => setOpen(null)}
            />
          </View>
        ) : null}
      </ScreenState>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  body: { gap: t.space[12] },
  summary: { flexDirection: 'row', alignItems: 'center', gap: t.size.profileGap },
  count: { flexDirection: 'row', alignItems: 'baseline' },
  summaryText: { flex: 1 },
  list: { gap: t.size.listGap },
}));
