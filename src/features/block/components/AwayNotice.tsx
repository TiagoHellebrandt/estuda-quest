import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { GameIcon, IconButton, Text } from '@/ui';

export type AwayNoticeProps = { seconds: number; onClose: () => void };

/**
 * S09, como em PerguntaSaiuDoApp: o aviso amarelo no alto do pergaminho, com o relógio, quanto
 * tempo o aluno ficou fora e o X para fechar. Neutro: informa, não acusa.
 */
export function AwayNotice({ seconds, onClose }: AwayNoticeProps) {
  const styles = useStyles();
  return (
    <View
      testID="away-notice"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={styles.box}
    >
      <View style={styles.icon}>
        <GameIcon name="clock" size={22} strokeWidth={2.2} testID="away-notice-icon" />
      </View>
      <Text variant="caption" style={styles.text}>
        {texts.block.leftApp(seconds)}
      </Text>
      {/* 44 no protótipo, 48 pelo toque; a margem negativa mantém o quadro na altura do HTML */}
      <View style={styles.close}>
        <IconButton icon="close" accessibilityLabel={texts.block.closeAway} onPress={onClose} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.size.listGap,
    backgroundColor: t.color.away,
    borderColor: t.color.awayBorder,
    borderWidth: t.size.alternativeBorder,
    borderRadius: t.radius.alternative,
    paddingVertical: t.size.listGap,
    paddingHorizontal: t.space[12],
  },
  icon: { paddingTop: t.size.cardBorder },
  text: { flex: 1 },
  close: {
    marginVertical: -t.size.listGap,
    marginRight: -t.space[8],
  },
}));
