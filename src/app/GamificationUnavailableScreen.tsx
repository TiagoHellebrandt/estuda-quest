import { texts } from '@/content/pt-BR';
import { EmptyState, Screen } from '@/ui';

import { useRetryGamificationFlag } from './useGamificationFlag';

/** S23 Gamificação indisponível: a flag está desligada e o módulo inteiro some. */
export function GamificationUnavailableScreen() {
  const retry = useRetryGamificationFlag();
  const t = texts.gamificationUnavailable;
  return (
    <Screen>
      <EmptyState
        icon="pause-circle-outline"
        title={t.title}
        message={t.message}
        action={{ label: t.retry, accessibilityLabel: t.retryA11y, onPress: retry }}
      />
    </Screen>
  );
}
