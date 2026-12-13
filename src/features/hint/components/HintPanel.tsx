import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { HintRequest } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Button, Text } from '@/ui';

import { useHint } from '../hooks/useHint';

export type HintPanelProps = { request: HintRequest };

/** S08: a dica da questão errada, em streaming, com Parar e a dica padrão quando a da IA falha. */
export function HintPanel({ request }: HintPanelProps) {
  const styles = useStyles();
  const { view, ask, stop } = useHint(request);

  if (view.status === 'idle') {
    return (
      <Button
        variant="secondary"
        icon="bulb-outline"
        label={texts.hint.ask}
        accessibilityLabel={texts.hint.askA11y}
        onPress={ask}
      />
    );
  }

  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      <Text variant="caption" color="textSecondary">
        {view.status === 'fallback' ? texts.hint.fallbackTitle : texts.hint.title}
      </Text>
      {view.status === 'streaming' && view.text ? <Text>{view.text.trim()}</Text> : null}
      {view.status === 'done' ? <Text>{view.text.trim()}</Text> : null}
      {view.status === 'fallback' ? <Text>{texts.hint.fallback}</Text> : null}
      {view.status === 'stopped' ? <Text color="textSecondary">{texts.hint.stopped}</Text> : null}
      {view.status === 'streaming' ? (
        <View style={styles.row}>
          <Text variant="caption" color="textSecondary">
            {texts.hint.writing}
          </Text>
          <Button
            variant="secondary"
            label={texts.hint.stop}
            accessibilityLabel={texts.hint.stopA11y}
            onPress={stop}
          />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  panel: {
    gap: t.space[8],
    padding: t.space[16],
    borderRadius: t.radius.card,
    backgroundColor: t.color.hint,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[12],
  },
}));
