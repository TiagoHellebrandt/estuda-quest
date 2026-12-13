import type { ReactNode } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { BlockAnswer } from '@/domain/blockRun';
import type { Question } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Badge, Button, Card, Icon, Text } from '@/ui';

export type AnswerFeedbackProps = {
  question: Question;
  given: BlockAnswer;
  /** A dica (S08), quando liberada; vem montada de fora. */
  hint?: ReactNode;
  onNext: () => void;
};

/** Certo ou errado na hora, com ícone e texto, o gabarito quando errou e os pontos otimistas. */
export function AnswerFeedback({ question, given, hint, onNext }: AnswerFeedbackProps) {
  const styles = useStyles();
  const tone = given.correct ? 'success' : 'danger';
  const right = question.alternatives.find((a) => a.id === question.correctAlternativeId);
  return (
    <Card style={styles.card}>
      <View accessible accessibilityLiveRegion="polite" style={styles.texts}>
        <View style={styles.row}>
          <Icon
            name={given.correct ? 'checkmark-circle' : 'close-circle'}
            color={tone}
            testID={`answer-feedback-icon-${tone}`}
          />
          <Text variant="subtitle" color={tone}>
            {given.correct ? texts.block.right : texts.block.wrong}
          </Text>
        </View>
        {given.timedOut ? <Text>{texts.block.timeUp}</Text> : null}
        {!given.correct && right ? <Text>{texts.block.rightAnswer(right.label)}</Text> : null}
      </View>
      {given.points.total > 0 ? (
        <Badge
          tone="points"
          icon="star"
          label={texts.block.points(given.points.total)}
          accessibilityLabel={texts.points.a11y(String(given.points.total))}
        />
      ) : null}
      {hint}
      <Button label={texts.block.next} accessibilityLabel={texts.block.next} onPress={onNext} />
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[12] },
  texts: { gap: t.space[8] },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
}));
