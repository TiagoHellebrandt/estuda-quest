import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { mapText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme/makeStyles';
import { useTheme } from '@/theme/useTheme';
import { Text } from '@/ui/Text';

export type MissionsPeekData = {
  done: number;
  total: number;
  /** progress de 0 a 1; count já no texto do protótipo ("3 de 5"). */
  items: readonly { title: string; count: string; progress: number }[];
  onOpenMissions: () => void;
};

// O ícone do cartão em Trilha.dc.html: caixa com o visto, traço branco.
const CHECKBOX = ['M9 11l3 3 8-8', 'M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11'];
const CHEVRON = 'M6 9l6 6 6-6';

const percent = (n: number) => `${Math.round(Math.min(1, Math.max(0, n)) * 100)}%` as const;

/** Cartão "Missões de hoje · 1 de 3" no topo do mapa, com barra, que abre a lista do dia. */
export function MissionsPeek({ done, total, items, onOpenMissions }: MissionsPeekData) {
  const styles = useStyles();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const count = mapText.missionsCount(done, total);
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${mapText.missionsTitle} ${count}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={styles.head}
      >
        <View style={styles.icon}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}>
            {CHECKBOX.map((d) => (
              <Path
                key={d}
                d={d}
                stroke={theme.color.onCelebration}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        </View>
        <View style={styles.titles}>
          <View style={styles.titleRow}>
            <Text variant="mapCardTitle">{mapText.missionsTitle}</Text>
            <Text variant="mapCardCount" color="textSecondary">
              {count}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: percent(total > 0 ? done / total : 0) }]} />
          </View>
        </View>
        <View style={open ? styles.chevronOpen : undefined}>
          <Svg
            width={theme.size.mapChevron}
            height={theme.size.mapChevron}
            viewBox="0 0 24 24"
            fill="none"
            accessible={false}
          >
            <Path d={CHEVRON} stroke={theme.color.text} strokeWidth={2.2} strokeLinecap="round" />
          </Svg>
        </View>
      </Pressable>
      {open ? (
        <View style={styles.sheet}>
          {items.map((item) => (
            <View key={item.title} style={styles.row}>
              <View style={styles.titles}>
                <Text variant="mapCardItem">{item.title}</Text>
                <View style={[styles.track, styles.itemTrack]}>
                  <View style={[styles.fill, { width: percent(item.progress) }]} />
                </View>
              </View>
              <Text variant="fineBold" color="textSecondary" style={styles.count}>
                {item.count}
              </Text>
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mapText.missionsLink}
            onPress={onOpenMissions}
            style={styles.link}
          >
            <Text variant="label">{mapText.missionsLink}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.mapCard,
    overflow: 'hidden',
  },
  head: {
    minHeight: t.size.mapCardHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.size.mapCardPaddingV,
    paddingHorizontal: t.size.mapCardPaddingH,
  },
  icon: {
    width: t.size.mapCardIcon,
    height: t.size.mapCardIcon,
    borderRadius: t.radius.button,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    backgroundColor: t.color.achievement,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1, gap: t.space[4] + 2 },
  // o espaço entre "Missões de hoje" e "· 1 de 3"
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.space[4] },
  track: {
    height: t.size.mapBar,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.background,
    overflow: 'hidden',
  },
  itemTrack: { height: t.size.mapItemBar },
  fill: { height: '100%', backgroundColor: t.color.achievement },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
  sheet: {
    paddingHorizontal: t.size.mapCardPaddingH,
    paddingBottom: t.size.mapCardPaddingH,
    gap: t.size.listGap,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.listGap,
    minHeight: t.size.headerButton,
  },
  count: { minWidth: t.size.mapCount, textAlign: 'right' },
  // 48 dp de toque (o protótipo usa 44)
  link: {
    minHeight: t.touchTarget,
    borderRadius: t.radius.button,
    backgroundColor: t.color.step,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
