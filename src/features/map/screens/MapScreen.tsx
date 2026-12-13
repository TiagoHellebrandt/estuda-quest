import { mapText } from '../../../content/pt-BR.extras';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { DayMap, type DayMapProps } from '../components/DayMap';

export type MapScreenProps = DayMapProps;

// Mapa do dia (S06, versão P1) sozinho na tela: título e o corpo do mapa.
export function MapScreen(props: MapScreenProps) {
  return (
    <Screen scroll>
      <Text variant="title">{mapText.title}</Text>
      <DayMap {...props} />
    </Screen>
  );
}
