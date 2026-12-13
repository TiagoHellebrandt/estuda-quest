import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { GameIcon } from './GameIcon';
import { Text } from './Text';

export type OfflineBannerProps = {
  visible: boolean;
  message: string;
  detail?: string;
};

// Faixa "Sem internet" do protótipo Offline: marinho, cantos de 14, wi-fi cortado e texto branco.
// O texto vem da tela (pt-BR.ts); aqui só a forma.
export function OfflineBanner({ visible, message, detail }: OfflineBannerProps) {
  const styles = useStyles();
  if (!visible) return null;
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={detail ? `${message}. ${detail}` : message}
      accessibilityLiveRegion="polite"
      style={styles.bar}
    >
      <GameIcon
        testID="offline-icon"
        name="wifiOff"
        size={22}
        strokeWidth={2.2}
        color="onOffline"
      />
      <View style={styles.texts}>
        <Text variant="label" color="onOffline">
          {message}
        </Text>
        {detail ? (
          <Text variant="caption" color="onOffline">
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
    gap: t.size.headerGap,
    minHeight: t.touchTarget,
    borderRadius: t.radius.alternative,
    paddingHorizontal: t.size.headerMargin,
    paddingVertical: t.space[8],
    backgroundColor: t.color.offline,
  },
  texts: { flex: 1 },
}));
