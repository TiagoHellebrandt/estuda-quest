import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { Button, Screen, Text } from '@/ui';

type Props = NativeStackScreenProps<RootStackParams, 'Map'>;

/** S06 Mapa do dia. A lista de baús entra na F06-T05; o perfil, o ranking e as missões abrem por aqui até as abas. */
export function MapScreen({ navigation }: Props) {
  return (
    <Screen>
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
    </Screen>
  );
}
