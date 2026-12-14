import { Pressable, View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { socialText } from '@/content/pt-BR.extras';
import type { RankingItem } from '@/domain/schemas';
import type { ColorToken, TypographyToken } from '@/theme';
import { makeStyles, useTheme } from '@/theme';
import { formatNumber, GameIcon, Text } from '@/ui';

export type RankingHeaderProps = {
  /** Os três primeiros da semana, na ordem do servidor. */
  top: readonly RankingItem[];
  /** O aluno: no pódio ele aparece como "Você", como na lista. */
  meId: string;
  onSearch: () => void;
  onTieRule: () => void;
};

type Place = { height: number; color: ColorToken; variant: TypographyToken };

/** Ranking.dc.html: o topo roxo com a busca, o prazo da semana, o desempate e o pódio. */
export function RankingHeader({ top, meId, onSearch, onTieRule }: RankingHeaderProps) {
  const styles = useStyles();
  const t = useTheme();
  const places: Place[] = [
    { height: t.size.podiumFirst, color: 'points', variant: 'podiumFirst' },
    { height: t.size.podiumSecond, color: 'selected', variant: 'podiumSecond' },
    { height: t.size.podiumThird, color: 'streak', variant: 'ringCount' },
  ];
  // 2º à esquerda, 1º no meio e 3º à direita
  const podium = [1, 0, 2].flatMap((index) => {
    const item = top[index];
    const place = places[index];
    return item && place ? [{ item, place }] : [];
  });
  const side = t.size.headerButton;
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text variant="title" color="onCelebration" accessibilityRole="header" style={styles.title}>
          {texts.ranking.title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={socialText.searchTitle}
          onPress={onSearch}
          hitSlop={(t.touchTarget - side) / 2}
          style={styles.search}
        >
          <GameIcon name="search" size={22} color="onCelebration" strokeWidth={2.1} />
        </Pressable>
        <View accessible accessibilityLabel={texts.ranking.week} style={styles.closes}>
          <Text variant="badge" numberOfLines={1}>
            {texts.ranking.closes}
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${texts.ranking.tieLead} ${texts.ranking.tieShort}`}
        accessibilityHint={texts.ranking.tieTitle}
        onPress={onTieRule}
        style={styles.tie}
      >
        <View style={styles.infoDot}>
          <Text variant="reward" color="celebration">
            {texts.ranking.tieIcon}
          </Text>
        </View>
        <Text variant="fineSemi" color="onCelebration" style={styles.grow}>
          <Text variant="fineBlack" color="onCelebration">
            {texts.ranking.tieLead}
          </Text>{' '}
          {texts.ranking.tieShort}
        </Text>
      </Pressable>
      <View accessibilityLabel={texts.ranking.podiumA11y} style={styles.podium}>
        {podium.map(({ item, place }) => {
          const points = formatNumber(item.weekPoints);
          const name = item.userId === meId ? texts.ranking.you : item.displayName;
          return (
            <View
              key={item.userId}
              accessible
              accessibilityLabel={texts.ranking.rowA11y(item.position, name, points)}
              style={styles.step}
            >
              <Text
                variant="fineBold"
                color="onCelebration"
                numberOfLines={1}
                style={styles.center}
              >
                {name}
              </Text>
              <Text variant="footnote" color="onCelebration" style={styles.center}>
                {points}
              </Text>
              <View
                style={[
                  styles.block,
                  { height: place.height, backgroundColor: t.color[place.color] },
                ]}
              >
                <Text variant={place.variant}>{texts.ranking.position(item.position)}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    backgroundColor: t.color.celebration,
    paddingTop: t.space[16],
    paddingHorizontal: t.space[16],
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  title: { flex: 1, minWidth: 0 },
  search: {
    width: t.size.headerButton,
    height: t.size.headerButton,
    borderRadius: t.radius.button,
    backgroundColor: t.color.onCelebrationButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closes: {
    backgroundColor: t.color.ranking,
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    paddingVertical: t.space[4],
    paddingHorizontal: t.size.sealPadding,
  },
  // 44 no protótipo; 48 pela regra de toque
  tie: {
    marginTop: t.space[8],
    marginBottom: t.space[12],
    minHeight: t.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.listGap,
    backgroundColor: t.color.onCelebrationPanel,
    borderWidth: t.size.cardBorder,
    borderColor: t.color.onCelebrationBorder,
    borderRadius: t.radius.tile,
    paddingVertical: t.space[8],
    paddingHorizontal: t.space[12],
  },
  infoDot: {
    width: t.size.infoDot,
    height: t.size.infoDot,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: { flex: 1 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[8] },
  step: { flex: 1, alignItems: 'center', gap: t.space[4] },
  center: { textAlign: 'center' },
  block: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingTop: t.space[8],
    borderTopLeftRadius: t.radius.rankRow,
    borderTopRightRadius: t.radius.rankRow,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
}));
