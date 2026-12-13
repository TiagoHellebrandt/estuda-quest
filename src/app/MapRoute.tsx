import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import { MapScreen } from '@/features/block/screens/MapScreen';
import { DayMap } from '@/features/map/components/DayMap';
import type { MissionsPeekData } from '@/features/map/components/MissionsPeek';
import { useMissions } from '@/features/missions/hooks/useMissions';
import type { RootStackParams } from '@/lib/navigation';

/**
 * O mapa do dia com toque para andar (F09, F13-T03): o progresso vem da feature block, o desenho
 * da map e o cartão "Missões de hoje" das missões do dia.
 */
export function MapRoute(props: NativeStackScreenProps<RootStackParams, 'Map'>) {
  const { items } = useMissions();
  const missions: MissionsPeekData | undefined = items
    ? {
        done: items.filter((item) => item.done).length,
        total: items.length,
        items: items.map(({ mission, value }) => ({
          title: mission.title,
          count: texts.missions.progress(value, mission.target),
          progress: mission.target > 0 ? value / mission.target : 0,
        })),
        onOpenMissions: () => props.navigation.navigate('Missions'),
      }
    : undefined;
  return (
    <MapScreen
      {...props}
      // O DayMap passa o índice do baú tocado, mas só o baú seguinte ao último feito fica
      // liberado: o openNext do MapScreen não precisa dele e o descarta de propósito.
      renderMap={({ blocksCompleted, avatar, onOpenChest }) => (
        <DayMap
          blocksCompleted={blocksCompleted}
          avatar={avatar}
          onOpenChest={onOpenChest}
          missions={missions}
        />
      )}
    />
  );
}
