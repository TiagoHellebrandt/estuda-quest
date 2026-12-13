import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { MapScreen } from '@/features/block/screens/MapScreen';
import { DayMap } from '@/features/map/components/DayMap';
import type { RootStackParams } from '@/lib/navigation';

/** O mapa do dia com toque para andar (F09): o progresso vem da feature block, o desenho da map. */
export function MapRoute(props: NativeStackScreenProps<RootStackParams, 'Map'>) {
  return (
    <MapScreen
      {...props}
      // O DayMap passa o índice do baú tocado, mas só o baú seguinte ao último feito fica
      // liberado: o openNext do MapScreen não precisa dele e o descarta de propósito.
      renderMap={({ blocksCompleted, avatar, onOpenChest }) => (
        <DayMap blocksCompleted={blocksCompleted} avatar={avatar} onOpenChest={onOpenChest} />
      )}
    />
  );
}
