import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { texts } from '@/content/pt-BR';
import type { Subject } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Text, Timer } from '@/ui';

import type { Bonus } from '../hooks/useBlockRun';

export type ParchmentCardProps = {
  /** Questão atual, de 0 a total - 1. */
  index: number;
  total: number;
  subject: Subject;
  remainingMs: number;
  totalMs: number;
  bonus: Bonus;
  answered: boolean;
  children: ReactNode;
  footer: ReactNode;
};

const BONUS_TEXT: Record<Bonus, string> = {
  on: texts.block.bonusOn,
  off: texts.block.bonusOff,
  lost: texts.block.bonusLost,
};

/** A faixa enrolada no alto do pergaminho, em degradê. Só enfeite. */
function Roll() {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.roll} accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" accessible={false}>
        <Defs>
          <LinearGradient id="parchment-roll" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.parchment.rollLight} />
            <Stop offset="1" stopColor={theme.parchment.rollDark} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#parchment-roll)" />
      </Svg>
    </View>
  );
}

/**
 * O pergaminho que vira o cartão da questão (PerguntaAberta): faixa, PERGAMINHO N DE 5, chip da
 * disciplina, cronômetro redondo, traços das questões com o rótulo do bônus, o miolo que rola e o
 * rodapé fixo.
 */
export function ParchmentCard({
  index,
  total,
  subject,
  remainingMs,
  totalMs,
  bonus,
  answered,
  children,
  footer,
}: ParchmentCardProps) {
  const styles = useStyles();
  const seconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  return (
    <View style={styles.card}>
      <Roll />
      <View style={styles.top}>
        <Text variant="label" color="achievement">
          {texts.block.progress(index + 1, total)}
        </Text>
        <View style={styles.subject}>
          <Text variant="miniBold">{texts.block.subjects[subject]}</Text>
        </View>
        <View style={styles.grow} />
        <Timer
          remainingMs={remainingMs}
          totalMs={totalMs}
          bonus={bonus === 'on'}
          accessibilityLabel={texts.block.timeLeftA11y(seconds)}
        />
      </View>
      <View style={styles.pips}>
        <View
          style={styles.pipRow}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        >
          {Array.from({ length: total }, (_, i) => {
            const kind = i < index ? 'done' : i === index ? 'current' : 'next';
            return <View key={i} testID={`pip-${kind}`} style={[styles.pip, styles[kind]]} />;
          })}
        </View>
        {answered ? null : (
          <Text variant="miniBold" color={bonus === 'on' ? 'accentText' : 'textSecondary'}>
            {BONUS_TEXT[bonus]}
          </Text>
        )}
      </View>
      <ScrollView style={styles.grow} contentContainerStyle={styles.body}>
        {children}
      </ScrollView>
      <View style={styles.footer}>{footer}</View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    flex: 1,
    backgroundColor: t.color.parchment,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.gameStrong,
    overflow: 'hidden',
  },
  roll: {
    height: t.size.parchmentRoll + t.size.gameBorder,
    borderBottomWidth: t.size.gameBorder,
    borderBottomColor: t.parchment.rollOutline,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.listGap,
    paddingTop: t.space[12],
    paddingHorizontal: t.size.panelPaddingV,
    paddingBottom: t.space[4],
  },
  subject: {
    backgroundColor: t.color.background,
    borderRadius: t.radius.tag,
    paddingVertical: t.space[4],
    paddingHorizontal: t.space[8],
  },
  grow: { flex: 1 },
  pips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.pointsGap,
    paddingHorizontal: t.size.panelPaddingV,
    paddingBottom: t.size.pointsGap,
  },
  pipRow: { flexDirection: 'row', gap: t.size.pointsGap, marginRight: t.size.pointsGap },
  pip: { width: t.size.pipWidth, height: t.size.pipHeight, borderRadius: t.radius.pill },
  done: { backgroundColor: t.color.text },
  current: { backgroundColor: t.color.primary },
  next: { backgroundColor: t.color.pipPending },
  body: {
    paddingTop: t.space[8],
    paddingHorizontal: t.size.panelPaddingV,
    paddingBottom: t.space[12],
    gap: t.size.listGap,
  },
  footer: {
    borderTopWidth: t.size.cardBorder,
    borderTopColor: t.color.divider,
    paddingTop: t.space[12],
    paddingHorizontal: t.size.panelPaddingV,
    paddingBottom: t.size.panelPaddingV,
  },
}));
