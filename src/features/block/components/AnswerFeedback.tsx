import type { ReactNode } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { BlockAnswer } from '@/domain/blockRun';
import type { Question } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { GameIcon, Text } from '@/ui';

import type { Delivery } from '../hooks/useBlockRun';

export type AnswerFeedbackProps = {
  question: Question;
  given: BlockAnswer;
  delivery: Delivery;
  /** A dica (S08), quando liberada; vem montada de fora. */
  hint?: ReactNode;
};

const DELIVERY: Record<Delivery, string> = {
  queued: texts.block.queued,
  saving: texts.block.saving,
  saved: texts.block.saved,
  rejected: texts.block.rejected,
};

/** As parcelas dos pontos otimistas, como nos selinhos do protótipo (+10 acerto, +5 rápido, ×1,2). */
function breakdown({ points }: BlockAnswer): string[] {
  return [
    points.base > 0 ? texts.block.pointsBase(points.base) : null,
    points.speedBonus > 0 ? texts.block.pointsSpeed(points.speedBonus) : null,
    points.multiplier > 1 ? texts.block.pointsStreak(points.multiplier) : null,
  ].filter((part): part is string => part !== null);
}

/**
 * O quadro de baixo do pergaminho depois de responder (PerguntaAcertou e PerguntaErrou): certo ou
 * errado com ícone e texto, a letra certa quando errou e os pontos otimistas com o aviso do envio.
 */
export function AnswerFeedback({ question, given, delivery, hint }: AnswerFeedbackProps) {
  const styles = useStyles();
  const right = question.alternatives.find((a) => a.id === question.correctAlternativeId);
  const rightLabel = right?.label ?? '';
  if (given.correct) {
    return (
      // accessible: o leitor de tela lê título, parcelas e aviso juntos
      <View
        accessible
        testID="answer-feedback"
        accessibilityLiveRegion="polite"
        style={[styles.panel, styles.right]}
      >
        <View style={styles.title}>
          <GameIcon
            name="check"
            size={22}
            color="success"
            strokeWidth={3}
            testID="answer-feedback-icon-success"
          />
          <Text variant="cardTitle" color="success">
            {texts.block.right(given.points.total)}
          </Text>
        </View>
        <View style={styles.parts}>
          {breakdown(given).map((part) => (
            <View key={part} style={styles.part}>
              <Text variant="badge">{part}</Text>
            </View>
          ))}
        </View>
        <Text variant="miniSemi" color={delivery === 'rejected' ? 'danger' : 'success'}>
          {DELIVERY[delivery]}
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.panel, styles.wrong]}>
      <View accessibilityLiveRegion="polite" style={styles.title}>
        <GameIcon
          name="cross"
          size={22}
          color="danger"
          strokeWidth={3}
          testID="answer-feedback-icon-danger"
        />
        <Text variant="cardTitle" color="danger" style={styles.grow}>
          {given.timedOut ? texts.block.timeUp(rightLabel) : texts.block.wrong(rightLabel)}
        </Text>
      </View>
      {hint}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  panel: { borderRadius: t.radius.alternative, padding: t.space[12], gap: t.size.listGap },
  right: { backgroundColor: t.color.successSurface },
  wrong: { backgroundColor: t.color.dangerSurface },
  title: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  grow: { flex: 1 },
  parts: { flexDirection: 'row', flexWrap: 'wrap', gap: t.size.pointsGap },
  part: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.chip,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    paddingVertical: t.size.tagPaddingV,
    paddingHorizontal: t.space[8],
  },
}));
