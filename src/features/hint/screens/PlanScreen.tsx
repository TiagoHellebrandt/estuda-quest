import { useNavigation } from '@react-navigation/native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Button, Card, Screen, ScreenState, Text } from '@/ui';

import { HintCounter } from '../components/HintCounter';
import { PlanSkeleton } from '../components/PlanSkeleton';
import { useMe } from '../hooks/useMe';

/** S17 Plano e dicas da IA. Só mostra: não há pagamento nem assinatura no app. */
export function PlanScreen() {
  const navigation = useNavigation();
  const styles = useStyles();
  const query = useMe();
  const status = query.data ? 'ready' : query.isError ? 'error' : 'loading';

  return (
    <Screen scroll>
      <Text variant="title">{texts.plan.title}</Text>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<PlanSkeleton />}
        error={{
          title: texts.plan.loadError,
          retryLabel: texts.plan.retry,
          onRetry: () => void query.refetch(),
        }}
      >
        {query.data ? (
          <>
            <Card style={styles.card}>
              <Text variant="subtitle">{texts.plan.current[query.data.user.plan]}</Text>
              {query.data.hintQuota.limit === null ? (
                <Text>{texts.plan.unlimited}</Text>
              ) : (
                <HintCounter quota={query.data.hintQuota} />
              )}
            </Card>
            <Card style={styles.card}>
              <Text>{texts.plan.freemium}</Text>
              <Text>{texts.plan.premium}</Text>
            </Card>
          </>
        ) : null}
      </ScreenState>
      <Button
        variant="secondary"
        label={texts.plan.close}
        accessibilityLabel={texts.plan.closeA11y}
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[8] },
}));
