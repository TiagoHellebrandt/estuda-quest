import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { Button } from './Button';
import { GameIcon } from './GameIcon';
import { Text } from './Text';

export type ErrorPanelProps = {
  title: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

// Erro numa tela, como no protótipo Estados: aviso no quadrado vermelho claro, título, o que
// aconteceu e o botão azul de tentar de novo. O texto vem da tela (pt-BR.ts).
export function ErrorPanel({ title, message, retryLabel, onRetry }: ErrorPanelProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <View testID="error-icon-box" style={styles.iconBox}>
        <GameIcon testID="error-icon" name="warning" size={26} strokeWidth={2.2} color="danger" />
      </View>
      <View style={styles.texts}>
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Text variant="subtitle">{title}</Text>
        </View>
        {message ? <Text variant="bodyLong">{message}</Text> : null}
      </View>
      {retryLabel && onRetry ? (
        <View style={styles.button}>
          <Button label={retryLabel} accessibilityLabel={retryLabel} onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    gap: t.size.headerGap,
    alignItems: 'flex-start',
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
    padding: t.space[16],
  },
  iconBox: {
    width: t.size.bulb,
    height: t.size.bulb,
    borderRadius: t.radius.alternative,
    backgroundColor: t.color.dangerSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { gap: t.space[8], alignSelf: 'stretch' },
  button: { alignSelf: 'stretch' },
}));
