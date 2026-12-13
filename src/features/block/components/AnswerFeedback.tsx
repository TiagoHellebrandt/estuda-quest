import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { BlockAnswer } from '@/domain/blockRun';
import type { Question } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Badge, Button, Card, Text } from '@/ui';

export type AnswerFeedbackProps = {
  question: Question;
  given: BlockAnswer;
  onNext: () => void;
};

/** Certo ou errado na hora, com ícone e texto, o gabarito quando errou e os pontos otimistas. */
export function AnswerFeedback({ question, given, onNext }: AnswerFeedbackProps) {
  const styles = useStyles();
  const theme = useTheme();
  const tone = given.correct ? 'success' : 'danger';
  const right = question.alternatives.find((a) => a.id === question.correctAlternativeId);
  return (
    <Card style={styles.card}>
      <View accessible accessibilityLiveRegion="polite" style={styles.texts}>
        <View style={styles.row}>
          <Ionicons
            name={given.correct ? 'checkmark-circle' : 'close-circle'}
            size={24}
            color={theme.color[tone]}
            accessible={false}
          />
          <Text variant="subtitle" color={tone}>
            {given.correct ? texts.block.right : texts.block.wrong}
          </Text>
        </View>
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
      <Button label={texts.block.next} accessibilityLabel={texts.block.next} onPress={onNext} />
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[12] },
  texts: { gap: t.space[8] },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
}));
