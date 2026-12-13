import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { canRequestHint } from '@/domain/hints';
import type { HintRequest } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { Button, Text } from '@/ui';

import { useHint } from '../hooks/useHint';
import { useMe } from '../hooks/useMe';
import { HintCounter } from './HintCounter';

export type HintPanelProps = { request: HintRequest; onOpenPlan: () => void };

/**
 * S08: a dica da questão errada, em streaming, com Parar e a dica padrão quando a da IA falha.
 * Embaixo, o contador do Freemium; sem cota, o botão some e fica o caminho para o Plano (R08).
 */
export function HintPanel({ request, onOpenPlan }: HintPanelProps) {
  const styles = useStyles();
  const { view, ask, stop } = useHint(request);
  const quota = useMe().data?.hintQuota;
  // Sem a cota (ainda carregando ou /me com falha) o botão fica: quem barra é o servidor (429).
  const exhausted = view.status === 'limit' || (quota ? !canRequestHint(quota) : false);

  const footer = (
    <>
      {quota ? <HintCounter quota={quota} /> : null}
      {exhausted && view.status !== 'streaming' && view.status !== 'waiting' ? (
        <Button
          variant="ghost"
          label={texts.hint.plan}
          accessibilityLabel={texts.hint.plan}
          onPress={onOpenPlan}
        />
      ) : null}
    </>
  );

  if (view.status === 'idle') {
    return (
      <View style={styles.idle}>
        {exhausted ? null : (
          <Button
            variant="secondary"
            icon="bulb-outline"
            label={texts.hint.ask}
            accessibilityLabel={texts.hint.askA11y}
            onPress={ask}
          />
        )}
        {footer}
      </View>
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
      {view.status === 'limit' ? <Text>{texts.hint.limit}</Text> : null}
      {view.status === 'stopped' ? <Text color="textSecondary">{texts.hint.stopped}</Text> : null}
      {view.status === 'streaming' || view.status === 'waiting' ? (
        <View style={styles.row}>
          <Text variant="caption" color="textSecondary">
            {view.status === 'waiting' ? texts.hint.waiting : texts.hint.writing}
          </Text>
          <Button
            variant="secondary"
            label={texts.hint.stop}
            accessibilityLabel={texts.hint.stopA11y}
            onPress={stop}
          />
        </View>
      ) : null}
      {footer}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  idle: { gap: t.space[8] },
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
