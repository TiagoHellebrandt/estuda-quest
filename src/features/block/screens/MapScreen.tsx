import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';

import { texts } from '@/content/pt-BR';
import type { Avatar } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, ScreenState, Text } from '@/ui';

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
 * S06 Mapa do dia. O perfil, o ranking e as missões abrem por aqui até as abas.
 */
export function MapScreen({ navigation, renderMap }: Props) {
  const map = useMap();
  return (
    <Screen scroll>
      {/* Com a sessão aberta, o título faz as vezes do logo: o toque longo abre o painel (S24). */}
      <Text variant="title" onLongPress={() => navigation.navigate('Faults')}>
        {texts.map.title}
      </Text>
      <Button
        variant="secondary"
        label={texts.map.openProfile}
        accessibilityLabel={texts.map.openProfileA11y}
        onPress={() => navigation.navigate('Profile')}
      />
      <Button
        variant="secondary"
        label={texts.map.openRanking}
        accessibilityLabel={texts.map.openRankingA11y}
        onPress={() => navigation.navigate('Ranking')}
      />
      <Button
        variant="secondary"
        label={texts.map.openMissions}
        accessibilityLabel={texts.map.openMissionsA11y}
        onPress={() => navigation.navigate('Missions')}
      />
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
