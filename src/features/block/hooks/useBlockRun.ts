import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';

import {
  answerQuestion,
  nextQuestion,
  pointsBreakdown,
  startBlockRun,
  timeUp,
  type BlockRunState,
  type PointsBreakdown,
} from '@/domain/blockRun';
import { earnsSpeedBonus } from '@/domain/points';
import { deliveryOf, type Delivery } from '@/domain/queue';
import type { Block } from '@/domain/schemas';
import { useServices } from '@/lib/services';
import { useMe } from '@/lib/useMe';
import { useOnline } from '@/lib/useOnline';
import { newUuid } from '@/lib/uuid';

import { useCountdown } from './useCountdown';
import { useLeftApp } from './useLeftApp';

/** Em que pé está a resposta dada: na fila sem rede, enviando ou confirmada pelo servidor. */
export type { Delivery };

/** O bônus de rapidez da questão: valendo, passou dos 30 s ou perdido por sair do app. */
export type Bonus = 'on' | 'off' | 'lost';

/**
 * Lógica da questão (S07): o toque decide certo ou errado na hora pelo gabarito do bloco, sem
 * esperar a rede, e a resposta entra na fila com uuid v4 antes de qualquer envio. Se o timer zera
 * antes do toque, a questão conta como errada e entra na fila do mesmo jeito.
 */
export function useBlockRun(
  block: Block,
  /** Depois da quinta: os pontos do bloco e o answerId de cada resposta, na ordem (S10). */
  onFinished?: (breakdown: PointsBreakdown, answerIds: string[]) => void,
  /** O pergaminho já abriu: antes disso (baú, animação) o timer não corre (F13-T04b). */
  opened = true,
) {
  const { clock, queue, sender } = useServices();
  // O ×1,2 do otimista vem do último streak do servidor; sem /me ainda, sem multiplicador.
  const streakActive = useMe((me) => me.progress.streak.activeForMultiplier).data;
  const [state, setState] = useState<BlockRunState>(startBlockRun);
  const stateRef = useRef(state); // dois toques antes do novo render contam uma vez só
  // answerId de cada questão respondida: a dica (S08) é pedida sobre essa resposta.
  const [answerIds, setAnswerIds] = useState<Partial<Record<string, string>>>({});
  const question = block.questions[state.index];
  // A questão só começa quando o pergaminho abre: a chave muda e o timer recomeça cheio.
  const questionKey = `${block.id}:${state.index}:${opened ? 'open' : 'closed'}`;
  const running = state.phase === 'question' && opened;
  const countdown = useCountdown(question.timeLimitSec * 1000, questionKey, running);
  // Anti-cola (F06-T06): sair do app na questão tira o bônus de rapidez e vai para o servidor.
  const leftApp = useLeftApp(questionKey, running);

  const update = (next: BlockRunState) => {
    stateRef.current = next;
    setState(next);
  };

  const context = { streakActive: streakActive ?? false, leftApp };

  /** Grava a resposta decidida e a põe na fila; o mesmo estado (segundo toque) não faz nada. */
  const submit = (current: BlockRunState, next: BlockRunState) => {
    if (next === current) return;
    update(next);
    const given = next.answers[next.answers.length - 1];
    const answerId = newUuid();
    setAnswerIds((ids) => ({ ...ids, [given.questionId]: answerId }));
    queue.getState().enqueue(
      {
        answerId,
        blockId: block.id,
        questionId: given.questionId,
        alternativeId: given.alternativeId,
        elapsedMs: given.elapsedMs,
        answeredAtClient: new Date(clock.now()).toISOString(),
        leftAppDuringQuestion: context.leftApp,
      },
      given.points.total,
    );
    void sender.flush();
  };

  const answer = (alternativeId: string) => {
    const current = stateRef.current;
    const elapsedMs = Math.round(countdown.elapsedMs());
    submit(current, answerQuestion(block, current, { ...context, alternativeId, elapsedMs }));
  };

  // Timer zerado sem toque: errada, gabarito na tela e dica liberada (F06-T03). Sem lista de
  // dependências de propósito: submit muda a cada render, e o stateRef impede a resposta dobrada.
  const timeIsUp = running && countdown.remainingMs <= 0;
  useEffect(() => {
    if (!timeIsUp) return;
    const current = stateRef.current;
    submit(current, timeUp(block, current, context));
  });

  /** Vai para a próxima; depois da quinta, avisa uma vez só com os pontos do bloco (S10). */
  const next = () => {
    const current = stateRef.current;
    const after = nextQuestion(block, current);
    if (after === current) return;
    update(after);
    if (after.phase !== 'finished') return;
    const ids = block.questions.map((q) => answerIds[q.id]).filter((id) => id !== undefined);
    onFinished?.(pointsBreakdown(after), ids);
  };

  const answerId = answerIds[question.id];
  // A resposta segue na fila até o servidor confirmar: o aviso do acerto diz em que pé ela está.
  const inQueue = useStore(queue, (s) =>
    answerId ? s.queue.items.some((item) => item.answer.answerId === answerId) : false,
  );
  const outcome = useStore(queue, (s) => (answerId ? s.outcomes[answerId] : undefined));
  const online = useOnline();
  const delivery = deliveryOf({ inQueue, online, outcome });
  // O rótulo do bônus segue a regra dos pontos: menos de 30 s e sem sair do app.
  const elapsedMs = question.timeLimitSec * 1000 - countdown.remainingMs;
  const bonus: Bonus = leftApp ? 'lost' : earnsSpeedBonus(elapsedMs, leftApp) ? 'on' : 'off';

  return {
    question,
    index: state.index,
    phase: state.phase,
    given: state.phase === 'question' ? undefined : state.answers[state.index],
    answerId,
    delivery,
    bonus,
    remainingMs: countdown.remainingMs,
    leftApp,
    answer,
    next,
  };
}
