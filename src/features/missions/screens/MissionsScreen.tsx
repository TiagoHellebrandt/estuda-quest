import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';

import { OUTFIT_NAMES, texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { useGameSeals } from '@/store/useGameSeals';
import { makeStyles } from '@/theme';
import { Button, GameHeader, GameIcon, Icon, Screen, ScreenState, Text, Toast } from '@/ui';

import { HowItWorks } from '../components/HowItWorks';
import { MissionCard } from '../components/MissionCard';
import { MissionsLevelCard } from '../components/MissionsLevelCard';
import { MissionsSkeleton } from '../components/MissionsSkeleton';
import { MissionsSummary } from '../components/MissionsSummary';
import { useMissions } from '../hooks/useMissions';

type Props = NativeStackScreenProps<RootStackParams, 'Missions'>;

/** S12 Missões do dia (R11): resumo, nível, as três missões, resgate de XP e como funciona. */
export function MissionsScreen({ navigation }: Props) {
  const styles = useStyles();
  const missions = useMissions();
  const { items, source, level, serverTime, reward, failure } = missions;
  const status = items ? 'ready' : missions.isError ? 'error' : 'loading';
  const t = texts.missions;
  const seals = useGameSeals();
  const goToMap = () => navigation.navigate('Map');
  const fromAi = source === 'server';
  const sourceColor = fromAi ? 'accentText' : 'textSecondary';

  return (
    <View style={styles.root}>
      <Screen
        scroll
        density="game"
        header={
          <GameHeader
            title={t.title}
            titleStyle="label"
            back={{ accessibilityLabel: t.backA11y, onPress: goToMap }}
            {...seals}
          />
        }
      >
        <ScreenState
          status={status}
          loadingLabel={texts.loading}
          skeleton={<MissionsSkeleton />}
          error={{ title: t.loadError, retryLabel: t.retry, onRetry: missions.retry }}
        >
          {items && level && serverTime ? (
            <View style={styles.page}>
              <MissionsSummary
                done={items.filter((item) => item.done).length}
                total={items.length}
                serverTime={serverTime}
                receivedAt={missions.serverTimeReceivedAt}
              />
              <MissionsLevelCard {...level} />
              <View style={styles.source}>
                <GameIcon name="star" size={16} color={sourceColor} strokeWidth={2.1} />
                <Text variant="fineSemi" color={sourceColor} style={styles.grow}>
                  {fromAi ? t.fromAnswers : t.usual}
                </Text>
              </View>
              <View style={styles.list}>
                {items.map((item) => (
                  <MissionCard
                    key={item.mission.id}
                    item={item}
                    claiming={missions.claimingId === item.mission.id}
                    onClaim={() => missions.claim(item.mission.id)}
                  />
                ))}
              </View>
              {failure ? (
                <View style={styles.failure}>
                  <Icon name="alert-circle" color="danger" testID="claim-failure-icon" />
                  <Text color="danger" accessibilityLiveRegion="polite" style={styles.grow}>
                    {t.claimFailure[failure]}
                  </Text>
                </View>
              ) : null}
              <HowItWorks />
              <Button tall label={t.goToMap} accessibilityLabel={t.goToMapA11y} onPress={goToMap} />
            </View>
          ) : null}
        </ScreenState>
      </Screen>
      <View style={styles.toast} pointerEvents="none">
        <Toast
          tone="inverse"
          visible={reward !== null}
          onHide={missions.dismissReward}
          message={
            reward === null
              ? ''
              : reward.newItemId
                ? t.levelUp(reward.level, OUTFIT_NAMES[reward.newItemId] ?? reward.newItemId)
                : t.confirmed(reward.xp)
          }
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  page: { gap: t.space[12] },
  source: { flexDirection: 'row', alignItems: 'center', gap: t.size.pointsGap },
  grow: { flex: 1 },
  list: { gap: t.size.listGap },
  failure: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  toast: { position: 'absolute', left: 0, right: 0, bottom: t.space[24] },
}));
