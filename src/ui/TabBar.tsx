import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '../theme/makeStyles';
import { GameIcon } from './GameIcon';
import type { GameIconName } from './gameIcons';
import { Text } from './Text';

export type TabItem = {
  key: string;
  label: string;
  icon: GameIconName;
  active: boolean;
  /** O Mapa: botão redondo maior, com contorno, que sobe acima da barra. */
  center?: boolean;
  onPress: () => void;
};

/** A barra de abas do protótipo. */
export function TabBar({ items }: { items: readonly TabItem[] }) {
  const styles = useStyles();
  const { bottom } = useSafeAreaInsets();
  return (
    // A faixa transparente de cima é do botão do Mapa: no Android, o toque fora do pai se perde.
    <View pointerEvents="box-none" style={[styles.frame, { paddingBottom: bottom }]}>
      <View style={styles.background} />
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="tab"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: item.active }}
          aria-selected={item.active}
          onPress={item.onPress}
          style={[styles.tab, item.center && styles.center]}
        >
          {item.center ? (
            <View style={styles.circle}>
              <GameIcon name={item.icon} size={26} strokeWidth={2.2} />
            </View>
          ) : (
            <GameIcon name={item.icon} color={item.active ? 'link' : 'textSecondary'} />
          )}
          <Text
            variant={item.active || item.center ? 'tabActive' : 'tab'}
            color={item.center ? 'text' : item.active ? 'link' : 'textSecondary'}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  frame: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-around',
    marginTop: -t.size.tabCenterRise,
    minHeight: t.size.tabBarHeight + t.size.tabCenterRise,
    paddingTop: t.size.tabCenterRise + t.size.tabBarPadding,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: t.size.tabCenterRise,
    bottom: 0,
    backgroundColor: t.color.surface,
    borderTopWidth: t.size.cardBorder,
    borderTopColor: t.color.divider,
  },
  tab: {
    minWidth: t.size.tabCenter,
    minHeight: t.touchTarget,
    alignItems: 'center',
    gap: t.size.tabGap,
  },
  center: { marginTop: -t.size.tabCenterRise, gap: t.size.tabCenterGap },
  circle: {
    // no protótipo o contorno soma por fora dos 56
    width: t.size.tabCenter + 2 * t.size.gameBorder,
    height: t.size.tabCenter + 2 * t.size.gameBorder,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.color.primary,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
}));
