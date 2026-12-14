import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { canRequestHint, remainingHints } from '@/domain/hints';
import type { HintQuota, HintRequest } from '@/domain/schemas';
import { useMe } from '@/lib/useMe';
import { makeStyles } from '@/theme';
import { Button, Text } from '@/ui';

import { useHint, type HintView } from '../hooks/useHint';

export type HintPanelProps = { request: HintRequest; onOpenPlan: () => void };

/** "Entender o erro com a IA · restam N de 3 hoje"; sem contador no Premium ou sem o /me. */
function askLabel(quota: HintQuota | undefined): string {
  const left = quota ? remainingHints(quota) : null;
  return left === null || !quota?.limit ? texts.hint.ask : texts.hint.askLeft(left, quota.limit);
}

/** A linha de baixo do quadro "DICA DA IA": escrevendo, parada ou quantas restam. */
function statusLine(view: HintView, quota: HintQuota | undefined): string | null {
  if (view.status === 'waiting') return texts.hint.waiting;
  if (view.status === 'streaming') return texts.hint.writing;
  if (view.status === 'stopped') return view.counted ? texts.hint.stopped : texts.hint.stoppedEarly;
  const left = quota ? remainingHints(quota) : null;
  return left === null || !quota?.limit ? null : texts.hint.left(left, quota.limit);
}

/**
 * S08, dentro do quadro de quem errou, como nos protótipos PerguntaErrou, PerguntaDica,
 * PerguntaDicaPadrao e PerguntaSemDicas: o botão "Entender o erro com a IA" com as dicas que
 * restam; o quadro "DICA DA IA" com o texto em streaming, o cursor e o Parar; a dica padrão quando
 * a IA falha ou não há internet; e, sem cota (ou com o 429), "Acabaram as 3 dicas de hoje" com o
 * caminho para o Premium (R08).
 */
export function HintPanel({ request, onOpenPlan }: HintPanelProps) {
  const styles = useStyles();
  const { view, ask, stop } = useHint(request);
  const quota = useMe().data?.hintQuota;
  // Sem a cota (ainda carregando ou /me com falha) o botão fica: quem barra é o servidor (429).
  const exhausted =
    view.status === 'limit' ||
    (view.status === 'idle' && quota !== undefined && !canRequestHint(quota));

  if (exhausted) {
    return (
      <View style={styles.box} accessibilityLiveRegion="polite" testID="hint-out">
        <Text variant="rowTitle">{texts.hint.outTitle(quota?.limit ?? null)}</Text>
        <Text variant="wardrobeNote" color="textSecondary">
          {texts.hint.outBody}
        </Text>
        <Button
          variant="hintSoft"
          label={texts.hint.plan}
          accessibilityLabel={texts.hint.plan}
          onPress={onOpenPlan}
        />
      </View>
    );
  }

  if (view.status === 'idle') {
    const label = askLabel(quota);
    return (
      <Button
        variant="hint"
        gameIcon="hint"
        label={label}
        accessibilityLabel={label}
        onPress={ask}
      />
    );
  }

  if (view.status === 'fallback') {
    return (
      <View style={styles.box} accessibilityLiveRegion="polite" testID="hint-fallback">
        <Text variant="miniBlack" color="textSecondary">
          {texts.hint.fallbackTitle[view.reason]}
        </Text>
        <Text variant="hintBody">{texts.hint.fallback[view.reason]}</Text>
      </View>
    );
  }

  const running = view.status === 'streaming' || view.status === 'waiting';
  const text = view.status === 'streaming' || view.status === 'done' ? view.text.trim() : '';
  const status = statusLine(view, quota);
  return (
    <View style={[styles.box, styles.ai]} accessibilityLiveRegion="polite" testID="hint-ai">
      <Text variant="miniBlack" color="accentText">
        {texts.hint.title}
      </Text>
      {text || view.status === 'streaming' ? (
        // o cursor vai dentro do texto, como o <span> no <p> do protótipo: segue a última palavra.
        // O leitor de tela lê só a dica (accessibilityLabel), sem o cursor decorativo; sem texto, sem label vazio.
        <Text variant="hintBody" accessibilityLabel={text || undefined}>
          {text}
          {view.status === 'streaming' ? (
            <Text
              variant="hintBody"
              color="hintCursor"
              importantForAccessibility="no"
              accessibilityElementsHidden
            >
              {texts.hint.cursor}
            </Text>
          ) : null}
        </Text>
      ) : null}
      <View style={styles.status}>
        {status ? (
          <Text variant="footnote" color="textSecondary" style={styles.grow}>
            {status}
          </Text>
        ) : null}
        {running ? (
          <Button
            variant="stop"
            label={texts.hint.stop}
            accessibilityLabel={texts.hint.stopA11y}
            onPress={stop}
          />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // o quadro branco dentro do rosa de quem errou (PerguntaDica): raio 10, 12 por dentro, 6 entre
  box: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.card,
    padding: t.space[12],
    gap: t.size.pointsGap,
  },
  ai: { gap: t.space[8] },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[8],
  },
  grow: { flex: 1 },
}));
