import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';

import type { RootStackParams } from '@/lib/navigation';
import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Button, Screen, Text } from '@/ui';

type Props = NativeStackScreenProps<RootStackParams, 'Welcome'>;

/** S01 Boas-vindas. */
export function WelcomeScreen({ navigation }: Props) {
  const styles = useStyles();
  return (
    <Screen>
      <View style={styles.body}>
        {/* O logo: o toque longo abre o painel de falhas do mock (S24), só para a demonstração. */}
        <Text variant="title" onLongPress={() => navigation.navigate('Faults')}>
          {texts.appName}
        </Text>
        <Text color="textSecondary">{texts.welcome.subtitle}</Text>
      </View>
      <Button
        label={texts.welcome.start}
        accessibilityLabel={texts.welcome.startA11y}
        onPress={() => navigation.navigate('Login')}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  body: { flex: 1, justifyContent: 'center', gap: t.space[12] },
}));
