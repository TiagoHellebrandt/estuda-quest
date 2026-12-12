import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type OfflineBannerProps = {
  visible: boolean;
  message: string;
  detail?: string;
};

// Faixa "Sem internet". O texto vem da tela (pt-BR.ts); aqui só a forma.
export function OfflineBanner({ visible, message, detail }: OfflineBannerProps) {
  const styles = useStyles();
  const theme = useTheme();
  if (!visible) return null;
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={detail ? `${message}. ${detail}` : message}
      accessibilityLiveRegion="polite"
      style={styles.bar}
    >
      <Ionicons
        testID="offline-icon"
        name="cloud-offline"
        size={20}
        color={theme.color.onWarning}
        accessible={false}
      />
      <View style={styles.texts}>
        <Text variant="bodyStrong" color="onWarning">
          {message}
        </Text>
        {detail ? (
          <Text variant="caption" color="onWarning">
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[8],
    minHeight: t.touchTarget,
    paddingHorizontal: t.size.screenMargin,
    paddingVertical: t.space[8],
    backgroundColor: t.color.warning,
  },
  texts: { flex: 1 },
}));
