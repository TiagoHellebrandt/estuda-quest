import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { texts } from '@/content/pt-BR';
import type { RootStackParams } from '@/lib/navigation';
import { makeStyles } from '@/theme';
import { Badge, Button, Card, Icon, Screen, Text } from '@/ui';

type Props = NativeStackScreenProps<RootStackParams, 'Result'>;

/** S10 Resultado do bloco: acertos e pontos otimistas. O total do aluno o servidor corrige depois. */
export function ResultScreen({ route, navigation }: Props) {
  const { correct, total, points } = route.params;
  const styles = useStyles();
  return (
    <Screen scroll>
      <Card variant="game" style={styles.card}>
        <Icon name="trophy" color="text" />
        <Text variant="title">{texts.result.title}</Text>
        <Text variant="subtitle">{texts.result.correct(correct, total)}</Text>
        <Badge
          tone="points"
          icon="star"
          label={texts.result.points(points)}
          accessibilityLabel={texts.result.pointsA11y(points)}
        />
      </Card>
      <Button
        label={texts.result.backToMap}
        accessibilityLabel={texts.result.backToMap}
        onPress={() => navigation.popTo('Tabs', { screen: 'Map' })}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { alignItems: 'center', gap: t.space[12] },
}));
