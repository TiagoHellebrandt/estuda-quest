import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';

import { texts } from '@/content/pt-BR';
import type { Avatar } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { useGameSeals } from '@/store/useGameSeals';
import { GameHeader, Screen, ScreenState } from '@/ui';

import { ChestRow } from '../components/ChestRow';
import { MapSkeleton } from '../components/MapSkeleton';
import { useMap } from '../hooks/useMap';

/** O que o mapa desenhado (feature map, encaixada pelo src/app) recebe do progresso do servidor. */
export type MapBoardRequest = {
  blocksCompleted: number;
  avatar: Avatar;
  /** Abre o próximo bloco do aluno: só o baú seguinte ao último feito fica liberado. */
  onOpenChest: () => void;
};

type Props = NativeStackScreenProps<RootStackParams, 'Map'> & {
  /** Mapa com toque para andar (F09). Sem ele, fica a lista de baús da versão P0. */
  renderMap?: (request: MapBoardRequest) => ReactNode;
};

/**
 * S06 Mapa do dia, a aba do meio.
 */
export function MapScreen({ navigation, renderMap }: Props) {
  const map = useMap();
  const seals = useGameSeals();
  return (
    <Screen
      scroll
      header={
        // Com a sessão aberta, o título faz as vezes do logo: o toque longo abre o painel (S24).
        <GameHeader
          title={texts.map.title}
          titleStyle="label"
          onTitleLongPress={() => navigation.navigate('Faults')}
          bell={{
            accessibilityLabel: texts.header.notifications,
            onPress: () => navigation.navigate('Notifications'),
          }}
          {...seals}
        />
      }
    >
      <ScreenState
        status={map.status}
        loadingLabel={texts.loading}
        skeleton={<MapSkeleton />}
        error={{ title: texts.map.loadError, retryLabel: texts.map.retry, onRetry: map.retry }}
      >
        {renderMap && map.blocksCompleted !== undefined && map.avatar
          ? renderMap({
              blocksCompleted: map.blocksCompleted,
              avatar: map.avatar,
              onOpenChest: map.openNext,
            })
          : map.chests.map((chest) => (
              <ChestRow key={chest.number} chest={chest} onOpen={map.openNext} />
            ))}
      </ScreenState>
    </Screen>
  );
}
