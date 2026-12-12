import { texts } from '@/content/pt-BR';
import { Screen, Text } from '@/ui';

/** S06 Mapa do dia. A lista de baús entra na F06-T05. */
export function MapScreen() {
  return (
    <Screen>
      <Text variant="title">{texts.map.title}</Text>
    </Screen>
  );
}
