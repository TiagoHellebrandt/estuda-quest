import { mapText } from '../../../content/pt-BR.extras';
import { GameHeader } from '../../../ui/GameHeader';
import { Screen } from '../../../ui/Screen';
import { DayMap, type DayMapProps } from '../components/DayMap';

export type MapScreenProps = DayMapProps;

// Mapa do dia (S06) sozinho na tela: o mundo em pixel art com o título por cima, como no
// protótipo Trilha. No app, quem monta a tela com os selos e o sino é o MapScreen da feature block.
export function MapScreen(props: MapScreenProps) {
  return (
    <Screen overlayHeader header={<GameHeader title={mapText.title} titleStyle="label" />}>
      <DayMap {...props} />
    </Screen>
  );
}
