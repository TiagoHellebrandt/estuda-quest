import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { useStore } from 'zustand';

import { texts } from '@/content/pt-BR';
import { itemForLevel, levelProgress, OUTFITS } from '@/domain/level';
import { blockDeliveryOf } from '@/domain/queue';
import type { AchievementCode } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';
import { makeStyles, useTheme } from '@/theme';
import { Button, formatNumber, GameIcon, PixelCharacter, PixelStar, Screen, Text } from '@/ui';

import { useNextBlockSaved } from '../hooks/useBlock';

type Props = NativeStackScreenProps<RootStackParams, 'Result'>;

/**
 * S10 Resultado do bloco, fiel ao protótipo Resultado: os pontos são os otimistas do bloco (as
 * mesmas funções puras do servidor); a linha verde só aparece quando o servidor confirmou todas
 * as respostas do bloco, com o total da semana dele.
 */
export function ResultScreen({ route, navigation }: Props) {
  const { blockId, chest, subject, total, breakdown, answerIds, celebratedBefore } = route.params;
  const styles = useStyles();
  const perfect = breakdown.correct === total;
  // Só promete o próximo baú quando o servidor já mandou o bloco dele (a pré-carga do bloco).
  // No último baú o servidor responde 404 NO_MORE_BLOCKS e não há baú para liberar.
  const nextSaved = useNextBlockSaved(blockId);
  const nextChest = nextSaved ? chest + 1 : null;
  const toMap = () => navigation.popTo('Tabs', { screen: 'Map' });

  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: texts.result.correctLabel, value: texts.result.correct(breakdown.correct, total) },
    {
      label: texts.result.perCorrectLabel,
      value: texts.result.times(breakdown.correct, breakdown.perCorrect, breakdown.correctPoints),
    },
    {
      label: texts.result.fastLabel,
      value: texts.result.times(breakdown.fast, breakdown.perFast, breakdown.fastPoints),
    },
    { label: texts.result.streakLabel, value: texts.result.multiplier(breakdown.multiplier) },
    { label: texts.result.totalLabel, value: texts.result.total(breakdown.total), strong: true },
  ];

  return (
    <Screen scroll background="celebration" contentStyle={styles.content}>
      <Text variant="chestLabel" color="onCelebration">
        {texts.result.chest(chest, subject)}
      </Text>
      <Text variant="resultTitle" color="onCelebration" accessibilityRole="header">
        {perfect ? texts.result.perfect : texts.result.done}
      </Text>
      <Peek />
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text variant="subtitle">{texts.result.pointsTitle}</Text>
          <Text
            variant="score"
            color="celebration"
            accessibilityLabel={texts.result.pointsA11y(breakdown.total)}
          >
            {texts.result.points(breakdown.total)}
          </Text>
        </View>
        {rows.map((row) => (
          <View
            key={row.label}
            accessible
            accessibilityLabel={texts.result.rowA11y(row.label, row.value)}
            style={styles.row}
          >
            <Text variant={row.strong ? 'resultTotal' : 'resultRow'} color="textSecondary">
              {row.label}
            </Text>
            <Text variant={row.strong ? 'resultTotal' : 'priceNote'}>{row.value}</Text>
          </View>
        ))}
        <ServerLine answerIds={answerIds} />
        <LevelLine />
        <View
          style={styles.stamp}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text variant="badge">{texts.result.stamp(breakdown.correct, total)}</Text>
        </View>
      </View>
      <NewAchievements before={celebratedBefore} />
      {nextSaved ? <NextReady /> : null}
      <View style={styles.full}>
        <Button
          variant="result"
          label={texts.result.backToMap(nextChest)}
          accessibilityLabel={texts.result.backToMap(nextChest)}
          onPress={toMap}
        />
      </View>
      <View style={styles.pair}>
        <View style={styles.half}>
          <Button
            variant="outlineLight"
            label={texts.result.backToTrail}
            accessibilityLabel={texts.result.backToTrail}
            onPress={toMap}
          />
        </View>
        <View style={styles.half}>
          <Button
            variant="outlineLight"
            label={texts.result.seeRanking}
            accessibilityLabel={texts.result.seeRanking}
            onPress={() => navigation.popTo('Tabs', { screen: 'Ranking' })}
          />
        </View>
      </View>
    </Screen>
  );
}

/** O personagem do aluno espiando por trás do cartão de pontos (só a cabeça aparece). */
function Peek() {
  const styles = useStyles();
  const { size } = useTheme();
  const avatar = useMe((me) => me.user.avatar).data;
  return (
    <View style={styles.peek}>
      {avatar ? (
        <View style={styles.peekCharacter}>
          <PixelCharacter look={avatar} width={size.resultCharacter} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * Confirmado pelo servidor (com o total da semana dele) só quando ele confirmou cada resposta do
 * bloco; resposta recusada (409 ou 422) vira aviso com ícone e texto; o resto segue enviando.
 */
function ServerLine({ answerIds }: { answerIds: readonly string[] }) {
  const styles = useStyles();
  const { queue } = useServices();
  const items = useStore(queue, (s) => s.queue.items);
  const outcomes = useStore(queue, (s) => s.outcomes);
  const queued = items.map((i) => i.answer.answerId);
  const delivery = blockDeliveryOf({ answerIds, queued, outcomes });
  const week = useStore(queue, (s) => s.totals.confirmed.weekPoints);
  if (delivery.state === 'rejected') {
    return (
      <View style={styles.server} accessibilityLiveRegion="polite">
        <GameIcon name="warning" size={16} strokeWidth={3} color="danger" />
        <Text variant="fineBold" color="danger" style={styles.shrink}>
          {texts.result.rejected(delivery.rejected)}
        </Text>
      </View>
    );
  }
  if (delivery.state === 'sending') {
    return (
      <View style={styles.server} accessibilityLiveRegion="polite">
        <Text variant="fineBold" color="textSecondary">
          {texts.result.sending}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.server} accessibilityLiveRegion="polite">
      <GameIcon name="check" size={16} strokeWidth={3} color="success" />
      <Text variant="fineBold" color="success" style={styles.shrink}>
        {texts.result.confirmed(formatNumber(week))}
      </Text>
    </View>
  );
}

/** Nível e XP do servidor (GET /me): quanto falta para a próxima roupa. */
function LevelLine() {
  const styles = useStyles();
  // Vale o servidor: o nível vem do /me; o XP só diz quanto falta dentro dele.
  const level = useMe(({ progress }) => {
    const { current, needed } = levelProgress(progress.xp);
    return { level: progress.level, current, needed };
  }).data;
  if (!level) return null;
  const nextOutfit = itemForLevel(level.level + 1, OUTFITS) !== null;
  return (
    <View style={styles.level}>
      <View style={styles.chip}>
        <Text variant="fineBlack">{texts.result.level(level.level)}</Text>
      </View>
      <Text variant="fineBold" style={styles.shrink}>
        {texts.result.xp(level.current, level.needed, nextOutfit)}
      </Text>
    </View>
  );
}

/** As conquistas que chegaram do servidor depois de o bloco abrir: o cartão amarelo. */
function NewAchievements({ before }: { before: readonly AchievementCode[] }) {
  const styles = useStyles();
  const { size } = useTheme();
  const { celebrated } = useServices();
  const all = useStore(celebrated, (s) => s.celebrated);
  const fresh = all.filter((code) => !before.includes(code));
  return fresh.map((code) => {
    const name = texts.achievements.names[code];
    return (
      <View
        key={code}
        accessible
        accessibilityLabel={texts.result.newAchievementA11y(name)}
        style={styles.achievement}
      >
        <View style={styles.medal}>
          <PixelStar size={size.medalStar} />
        </View>
        <View style={styles.shrink}>
          <Text variant="badge">{texts.result.newAchievement}</Text>
          <Text variant="achievementName">{name}</Text>
          <Text variant="fine">{texts.result.badgeHint}</Text>
        </View>
      </View>
    );
  });
}

/** O próximo bloco já veio na pré-carga: dá para seguir mesmo sem internet. */
function NextReady() {
  const styles = useStyles();
  return (
    <View style={styles.ready}>
      <View style={styles.dot} />
      <Text variant="note" color="onCelebration">
        {texts.result.nextReady}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  content: {
    paddingTop: t.size.resultTop,
    paddingHorizontal: t.size.resultSide,
    paddingBottom: t.size.resultBottom,
    alignItems: 'center',
    gap: t.size.resultGap,
  },
  peek: { width: '100%', height: t.size.resultPeek, alignItems: 'center' },
  peekCharacter: { position: 'absolute', top: -t.size.resultRise, width: t.size.resultCharacter },
  card: {
    width: '100%',
    backgroundColor: t.color.surface,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.game,
    paddingHorizontal: t.space[16],
    paddingVertical: t.size.panelPaddingV,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[8],
    paddingVertical: t.size.resultRow,
    borderBottomWidth: t.size.cardBorder,
    borderBottomColor: t.color.rowDivider,
  },
  server: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.pointsGap,
    marginTop: t.size.listGap,
  },
  level: { flexDirection: 'row', alignItems: 'center', gap: t.space[8], marginTop: t.space[8] },
  chip: {
    backgroundColor: t.color.levelBadge,
    borderRadius: t.radius.pill,
    paddingVertical: t.size.resultChipV,
    paddingHorizontal: t.space[8],
  },
  shrink: { flex: 1 },
  stamp: {
    position: 'absolute',
    right: t.size.stampSide,
    top: -t.size.stampTop,
    backgroundColor: t.color.resultAccent,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.tag,
    boxShadow: t.shadow.game,
    paddingVertical: t.size.tagPaddingV,
    paddingHorizontal: t.size.stampPaddingH,
    transform: [{ rotate: `${t.size.stampTilt}deg` }],
  },
  achievement: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    backgroundColor: t.color.points,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.game,
    paddingVertical: t.size.achievementCardV,
    paddingHorizontal: t.size.achievementCardH,
  },
  medal: {
    width: t.size.medal,
    height: t.size.medal,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.surface,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ready: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  dot: {
    width: t.size.readyDot,
    height: t.size.readyDot,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.resultAccent,
  },
  full: { width: '100%' },
  pair: { flexDirection: 'row', gap: t.size.listGap, width: '100%' },
  half: { flex: 1 },
}));
