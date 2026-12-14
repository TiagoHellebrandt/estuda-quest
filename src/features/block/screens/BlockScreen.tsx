import { StackActions, useNavigation, type NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler } from 'react-native';

import { texts } from '@/content/pt-BR';
import { hintUnlocked, type BlockAnswer } from '@/domain/blockRun';
import type { Alternative, Block, HintRequest, Question } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { useGameSeals } from '@/store/useGameSeals';
import { makeStyles, useTheme } from '@/theme';
import { Button, ConfirmSheet, FieldBackdrop, GameHeader, Screen, ScreenState, Text } from '@/ui';

import { AlternativeButton, type AlternativeState } from '../components/AlternativeButton';
import { AnswerFeedback } from '../components/AnswerFeedback';
import { AwayNotice } from '../components/AwayNotice';
import { BlockSkeleton } from '../components/BlockSkeleton';
import { ParchmentCard } from '../components/ParchmentCard';
import { ScrollUnroll } from '../components/ScrollUnroll';
import { useBlock } from '../hooks/useBlock';
import { useAwayNotice } from '../hooks/useAwayNotice';
import { useBlockRun } from '../hooks/useBlockRun';

/** Encaixe da dica (S08): o src/app passa o painel da feature hint, que o bloco não importa. */
export type RenderHint = (request: HintRequest) => ReactNode;

/** O que o baú precisa para se desenhar: a folha só aparece com onTake. */
export type OpeningRequest = {
  blockIndex: number;
  total: number;
  /** Pergaminhos que já saíram do baú. */
  taken: number;
  subjectName: string;
  /** Pegar o próximo pergaminho; sem ele, o baú fica de fundo atrás do pergaminho que desenrola. */
  onTake?: () => void;
};

/**
 * Encaixe do baú (F09-T03, F13-T04b): o src/app passa o baú da feature map, que o bloco não
 * importa. Pegar o pergaminho desenrola o pergaminho, e a questão (e o timer) só começa depois.
 */
export type RenderOpening = (request: OpeningRequest) => ReactNode;

type Props = NativeStackScreenProps<RootStackParams, 'Block'> & {
  renderHint?: RenderHint;
  renderOpening?: RenderOpening;
};

/**
 * S07 Baú, pergaminho e questão (PerguntaAberta): o cabeçalho "Baú N" com a seta e os selos, o
 * chão do mapa escurecido e o pergaminho por cima. O bloco vem salvo, então responde mesmo offline.
 */
export function BlockScreen({ route, navigation, renderHint, renderOpening }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const query = useBlock(route.params.afterBlockId);
  const seals = useGameSeals();
  const [leaving, setLeaving] = useState(false);
  const [answered, setAnswered] = useState(0);
  const [stage, setStage] = useState<Stage>(renderOpening ? 'chest' : 'question');
  const block = query.data;
  const status = block ? 'ready' : query.isError ? 'error' : 'loading';
  // Antes de o bloco chegar não há o que perder: a seta volta direto.
  const askLeave = () => (block ? setLeaving(true) : navigation.goBack());
  // O voltar do Android pergunta como a seta; antes de o bloco chegar, segue o padrão.
  const hasBlock = Boolean(block);
  useEffect(() => {
    if (!hasBlock) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      // com outra tela por cima (o plano aberto pela dica), o voltar é dela
      if (!navigation.isFocused()) return false;
      setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, [hasBlock, navigation]);
  return (
    <Screen
      background="field"
      // o chão só escurece atrás do pergaminho; o baú fica no chão claro (Carta)
      backdrop={
        <FieldBackdrop
          dimFrom={!block || stage === 'question' ? theme.size.headerHeight : undefined}
        />
      }
      contentStyle={styles.content}
      header={
        <GameHeader
          title={block ? texts.block.chest(block.index) : texts.block.chestLoading}
          titleStyle="label"
          back={{ accessibilityLabel: texts.block.backA11y, onPress: askLeave }}
          {...seals}
        />
      }
    >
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
        {block ? (
          <OpenedBlock
            key={block.id}
            block={block}
            renderHint={renderHint}
            renderOpening={renderOpening}
            onAnsweredChange={setAnswered}
            onStageChange={setStage}
          />
        ) : null}
      </ScreenState>
      {block ? (
        <ConfirmSheet
          visible={leaving}
          title={texts.block.leaveTitle}
          text={
            answered === 0
              ? texts.block.leaveNone(block.index)
              : texts.block.leaveSome(answered, block.questions.length)
          }
          stay={{ label: texts.block.stay, onPress: () => setLeaving(false) }}
          leave={{
            label: texts.block.leave,
            onPress: () => {
              setLeaving(false);
              navigation.goBack();
            },
          }}
        />
      ) : null}
    </Screen>
  );
}

/** Baú no chão, pergaminho desenrolando ou a questão aberta. */
type Stage = 'chest' | 'unroll' | 'question';

function alternativeState(
  alternative: Alternative,
  question: Question,
  given: BlockAnswer | undefined,
  picked: string | null,
): AlternativeState {
  if (!given) return alternative.id === picked ? 'chosen' : 'idle';
  if (alternative.id === question.correctAlternativeId) return 'right';
  return alternative.id === given.alternativeId ? 'wrong' : 'locked';
}

type OpenedBlockProps = {
  block: Block;
  renderHint?: RenderHint;
  renderOpening?: RenderOpening;
  onAnsweredChange: (answered: number) => void;
  onStageChange: (stage: Stage) => void;
};

/**
 * O bloco aberto (Carta e Pergunta*): o baú vem primeiro, pegar o pergaminho o desenrola e só
 * então a questão abre, com o timer. Cada pergaminho seguinte também desenrola antes.
 */
function OpenedBlock({
  block,
  renderHint,
  renderOpening,
  onAnsweredChange,
  onStageChange,
}: OpenedBlockProps) {
  const styles = useStyles();
  const navigation = useNavigation<NavigationProp<RootStackParams>>();
  const [stage, setStage] = useState<Stage>(renderOpening ? 'chest' : 'question');
  const { celebrated } = useServices();
  // As conquistas já celebradas ao abrir o bloco: as que chegarem depois são deste bloco (S10).
  const [celebratedBefore] = useState(() => celebrated.getState().celebrated);
  // Depois da quinta questão, o resultado toma o lugar do bloco (voltar não reabre a questão).
  const run = useBlockRun(
    block,
    (breakdown, answerIds) =>
      navigation.dispatch(
        StackActions.replace('Result', {
          blockId: block.id,
          chest: block.index,
          subject: block.subject,
          total: block.questions.length,
          breakdown,
          answerIds,
          celebratedBefore,
        }),
      ),
    stage === 'question',
  );
  // A escolha antes do Confirmar (PerguntaEscolhida); cada questão começa sem escolha.
  const [pick, setPick] = useState<{ index: number; id: string } | null>(null);
  const answeredCount = run.index + (run.given ? 1 : 0);
  // S09: o aviso de quanto tempo o aluno ficou fora, só com a questão aberta
  const away = useAwayNotice(`${block.id}:${run.index}`, run.phase === 'question' && !run.given);
  useEffect(() => onAnsweredChange(answeredCount), [answeredCount, onAnsweredChange]);
  useEffect(() => onStageChange(stage), [stage, onStageChange]);

  if (run.phase === 'finished') return <Text variant="title">{texts.block.finished}</Text>;
  const chest = (onTake?: () => void) =>
    renderOpening?.({
      blockIndex: block.index,
      total: block.questions.length,
      taken: answeredCount,
      subjectName: texts.block.subjects[block.subject],
      onTake,
    });
  if (stage === 'chest') return chest(() => setStage('unroll'));
  if (stage === 'unroll') {
    return (
      <>
        {chest()}
        <ScrollUnroll onDone={() => setStage('question')} />
      </>
    );
  }
  const { question, given, answerId, remainingMs } = run;
  const picked = pick?.index === run.index ? pick.id : null;
  const isLast = run.index === block.questions.length - 1;
  // A dica só existe depois de errar ou de o tempo acabar (R10). O painel sai de cena com o
  // AnswerFeedback ao passar de questão, então cada questão começa sem dica.
  const hint =
    renderHint && given && answerId && hintUnlocked(given)
      ? renderHint({ questionId: question.id, alternativeId: given.alternativeId, answerId })
      : null;
  const footer = given ? (
    <Button
      label={isLast ? texts.block.toResult : texts.block.next}
      accessibilityLabel={isLast ? texts.block.toResult : texts.block.next}
      onPress={() => {
        run.next();
        // o próximo pergaminho também desenrola antes; depois do último, vem o resultado
        if (!isLast) setStage('unroll');
      }}
    />
  ) : picked ? (
    <Button
      variant="claim"
      label={texts.block.confirm}
      accessibilityLabel={texts.block.confirm}
      onPress={() => run.answer(picked)}
    />
  ) : (
    <Text variant="fine" color="textSecondary" style={styles.centered}>
      {texts.block.pickNone}
    </Text>
  );
  return (
    <ParchmentCard
      index={run.index}
      total={block.questions.length}
      subject={question.subject}
      remainingMs={remainingMs}
      totalMs={question.timeLimitSec * 1000}
      bonus={run.bonus}
      answered={Boolean(given)}
      footer={footer}
    >
      {away.seconds !== null && !given ? (
        <AwayNotice seconds={away.seconds} onClose={away.close} />
      ) : null}
      <Text variant="statement" accessibilityRole="header">
        {question.statement}
      </Text>
      {question.alternatives.map((alternative) => (
        <AlternativeButton
          key={alternative.id}
          alternative={alternative}
          state={alternativeState(alternative, question, given, picked)}
          onPress={(id) => setPick({ index: run.index, id })}
        />
      ))}
      {given ? (
        <AnswerFeedback question={question} given={given} delivery={run.delivery} hint={hint} />
      ) : null}
    </ParchmentCard>
  );
}

const useStyles = makeStyles((t) => ({
  // o pergaminho fica a 10 das bordas, 4 abaixo do cabeçalho e 12 acima do fim da tela
  content: {
    paddingHorizontal: t.size.listGap,
    paddingTop: t.space[4],
    paddingBottom: t.space[12],
  },
  centered: { textAlign: 'center' },
}));
