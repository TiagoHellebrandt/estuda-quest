import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, ScreenState, Text } from '@/ui';

import { ChestRow } from '../components/ChestRow';
import { MapSkeleton } from '../components/MapSkeleton';
import { useMap } from '../hooks/useMap';

type Props = NativeStackScreenProps<RootStackParams, 'Map'>;

/**
 * S06 Mapa do dia, versão P0: a lista de baús. O mapa com toque para andar vem na F09.
 * O perfil, o ranking e as missões abrem por aqui até as abas.
 */
export function MapScreen({ navigation }: Props) {
  const map = useMap();
  return (
    <Screen scroll>
      <Text variant="title">{texts.map.title}</Text>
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
        {map.chests.map((chest) => (
          <ChestRow key={chest.number} chest={chest} onOpen={map.openNext} />
        ))}
      </ScreenState>
    </Screen>
  );
}
