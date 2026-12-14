import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { makeStyles } from '@/theme';
import { GameIcon, type GameIconName, Text } from '@/ui';

type Props = {
  icon: GameIconName;
  title: string;
  sub?: string;
  /** Com toque, a linha é um botão com a seta. */
  onPress?: () => void;
  /** O que fica na ponta quando a linha não é um botão (a chave). */
  trailing?: ReactNode;
  /** 'points': o quadrado amarelo do plano. */
  tone?: 'plain' | 'points';
  /**
   * No protótipo, as linhas em div ou a (chaves, Notificações, Plano, Versão) somam o padding à
   * altura mínima e dão 72; as que são botão dão 56. Sem toque, a linha é bloco.
   */
  block?: boolean;
};

export function SettingRow({
  icon,
  title,
  sub,
  onPress,
  trailing,
  tone = 'plain',
  block = !onPress,
}: Props) {
  const styles = useStyles();
  const rowStyle = [styles.row, block && styles.block];
  const content = (
    <>
      <View style={[styles.icon, tone === 'points' && styles.points]}>
        <GameIcon name={icon} size={ICON} strokeWidth={2.1} />
      </View>
      <View style={styles.texts}>
        <Text variant="rowName">{title}</Text>
        {sub ? (
          <Text variant="fine" color="textSecondary">
            {sub}
          </Text>
        ) : null}
      </View>
    </>
  );
  if (!onPress) {
    return (
      <View style={rowStyle}>
        {content}
        {trailing}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sub ? `${title}. ${sub}` : title}
      onPress={onPress}
      style={rowStyle}
    >
      {content}
      <GameIcon name="chevron" size={ICON} color="textSecondary" strokeWidth={2.1} />
    </Pressable>
  );
}

const ICON = 20;

const useStyles = makeStyles((t) => ({
  row: {
    minHeight: t.size.rowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.space[8],
  },
  icon: {
    width: t.size.rowIcon,
    height: t.size.rowIcon,
    borderRadius: t.radius.button,
    backgroundColor: t.color.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: { minHeight: t.size.rowBlockHeight },
  points: { backgroundColor: t.color.points },
  texts: { flex: 1, minWidth: 0, gap: t.size.tabCenterGap },
}));
