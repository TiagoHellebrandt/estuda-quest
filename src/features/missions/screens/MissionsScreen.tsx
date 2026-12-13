import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { makeStyles } from '@/theme';
import { Button, Icon, Screen, ScreenState, Text } from '@/ui';

import { MissionCard } from '../components/MissionCard';
import { MissionsSkeleton } from '../components/MissionsSkeleton';
import { useMissions } from '../hooks/useMissions';

type Props = NativeStackScreenProps<RootStackParams, 'Missions'>;

/** S12 Missões do dia (R11): três missões, progresso do dia e resgate de XP. */
export function MissionsScreen({ navigation }: Props) {
  const styles = useStyles();
  const { items, isError, retry, claim, claimingId, failure } = useMissions();
  const status = items ? 'ready' : isError ? 'error' : 'loading';
  const t = texts.missions;

  return (
    <Screen scroll>
      <Text variant="title">{t.title}</Text>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<MissionsSkeleton />}
        error={{ title: t.loadError, retryLabel: t.retry, onRetry: retry }}
      >
        <View style={styles.list}>
          {items?.map((item) => (
            <MissionCard
              key={item.mission.id}
              item={item}
              claiming={claimingId === item.mission.id}
              onClaim={() => claim(item.mission.id)}
            />
          ))}
        </View>
      </ScreenState>
      {failure ? (
        <View style={styles.failure}>
          <Icon name="alert-circle" color="danger" testID="claim-failure-icon" />
          <Text color="danger" accessibilityLiveRegion="polite" style={styles.failureText}>
            {t.claimFailure[failure]}
          </Text>
        </View>
      ) : null}
      <Button
        variant="secondary"
        label={t.back}
        accessibilityLabel={t.backA11y}
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  list: { gap: t.space[16] },
  failure: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  failureText: { flex: 1 },
}));
