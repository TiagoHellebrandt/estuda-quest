import { Pressable, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type SegmentedTab<K extends string> = { key: K; label: string };

export type SegmentedTabsProps<K extends string> = {
  tabs: readonly SegmentedTab<K>[];
  selected: K;
  onChange: (key: K) => void;
  accessibilityLabel: string;
};

/**
 * Abas lado a lado numa faixa branca (Seguindo.dc.html): a escolhida em marinho com texto branco.
 * 44 no protótipo; o toque chega a 48 dp pela folga.
 */
export function SegmentedTabs<K extends string>({
  tabs,
  selected,
  onChange,
  accessibilityLabel,
}: SegmentedTabsProps<K>) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={styles.bar}>
      {tabs.map((tab) => {
        const on = tab.key === selected;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(tab.key)}
            hitSlop={(theme.touchTarget - theme.size.headerButton) / 2}
            style={[styles.tab, on && styles.selected]}
          >
            <Text variant="rowTitle" color={on ? 'onDark' : 'text'}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    backgroundColor: t.color.surface,
    borderRadius: t.radius.rankRow,
    borderWidth: t.size.cardBorder,
    borderColor: t.color.divider,
    padding: t.space[4],
  },
  tab: {
    flex: 1,
    minHeight: t.size.headerButton,
    borderRadius: t.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: t.color.dark },
}));
