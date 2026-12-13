import { StackActions, useNavigation, type NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState, type ReactNode } from 'react';

import { texts } from '@/content/pt-BR';
import { hintUnlocked, type BlockAnswer } from '@/domain/blockRun';
import type { Alternative, Block, HintRequest, Question } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { Screen, ScreenState, Text, Timer } from '@/ui';

import { AlternativeButton, type AlternativeState } from '../components/AlternativeButton';
import { AnswerFeedback } from '../components/AnswerFeedback';
import { BlockSkeleton } from '../components/BlockSkeleton';
import { useBlock } from '../hooks/useBlock';
import { useBlockRun } from '../hooks/useBlockRun';

/** Encaixe da dica (S08): o src/app passa o painel da feature hint, que o bloco não importa. */
export type RenderHint = (request: HintRequest) => ReactNode;

/**
 * Encaixe da abertura do baú (F09-T03): o src/app passa o baú da feature map, que o bloco não
 * importa. A questão (e o timer) só começa quando a abertura chama onDone.
 */
export type RenderOpening = (request: { blockIndex: number; onDone: () => void }) => ReactNode;

type Props = NativeStackScreenProps<RootStackParams, 'Block'> & {
  renderHint?: RenderHint;
  renderOpening?: RenderOpening;
};

/** S07 Questão com timer pela dificuldade. O bloco vem salvo, então responde mesmo offline. */
export function BlockScreen({ route, renderHint, renderOpening }: Props) {
  const query = useBlock(route.params.afterBlockId);
  const status = query.data ? 'ready' : query.isError ? 'error' : 'loading';
  return (
    <Screen background="question" scroll>
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<BlockSkeleton />}
        error={{
          title: texts.block.loadError,
          retryLabel: texts.block.retry,
          onRetry: () => void query.refetch(),
        }}
      >
        {/* key: outro bloco na mesma tela começa do zero, sem o estado do anterior */}
        {query.data ? (
          <OpenedBlock
            key={query.data.id}
            block={query.data}
            renderHint={renderHint}
            renderOpening={renderOpening}
          />
        ) : null}
      </ScreenState>
    </Screen>
  );
}

type OpenedBlockProps = {
  block: Block;
  renderHint?: RenderHint;
  renderOpening?: RenderOpening;
};

/** O baú abre primeiro; a questão monta depois, para o timer não correr durante a animação. */
function OpenedBlock({ block, renderHint, renderOpening }: OpenedBlockProps) {
  const [opened, setOpened] = useState(!renderOpening);
  if (!opened && renderOpening) {
    return renderOpening({ blockIndex: block.index, onDone: () => setOpened(true) });
  }
  return <BlockRun block={block} renderHint={renderHint} />;
}

function alternativeState(
  alternative: Alternative,
  question: Question,
  given: BlockAnswer | undefined,
): AlternativeState {
  if (!given) return 'idle';
  if (alternative.id === question.correctAlternativeId) return 'right';
  return alternative.id === given.alternativeId ? 'wrong' : 'locked';
}

function BlockRun({ block, renderHint }: { block: Block; renderHint?: RenderHint }) {
  const navigation = useNavigation<NavigationProp<RootStackParams>>();
  // Depois da quinta questão, o resultado toma o lugar do bloco (voltar não reabre a questão).
  const run = useBlockRun(block, (summary) =>
    navigation.dispatch(StackActions.replace('Result', summary)),
  );
  if (run.phase === 'finished') return <Text variant="title">{texts.block.finished}</Text>;
  const { question, given, answerId, remainingMs } = run;
  // A dica só existe depois de errar ou de o tempo acabar (R10). O painel sai de cena com o
  // AnswerFeedback ao passar de questão, então cada questão começa sem dica.
  const hint =
    renderHint && given && answerId && hintUnlocked(given)
      ? renderHint({ questionId: question.id, alternativeId: given.alternativeId, answerId })
      : null;
  return (
    <>
      <Text variant="caption" color="textSecondary">
        {texts.block.progress(run.index + 1, block.questions.length)}
      </Text>
      <Timer
        remainingMs={remainingMs}
        totalMs={question.timeLimitSec * 1000}
        accessibilityLabel={texts.block.timeLeftA11y(Math.ceil(remainingMs / 1000))}
      />
      {run.leftApp ? (
        <Text variant="caption" color="textSecondary" accessibilityLiveRegion="polite">
          {texts.block.leftApp}
        </Text>
      ) : null}
      <Text variant="bodyStrong">{question.statement}</Text>
      {question.alternatives.map((alternative) => (
        <AlternativeButton
          key={alternative.id}
          alternative={alternative}
          state={alternativeState(alternative, question, given)}
          onPress={run.answer}
        />
      ))}
      {given ? (
        <AnswerFeedback question={question} given={given} hint={hint} onNext={run.next} />
      ) : null}
    </>
  );
}
