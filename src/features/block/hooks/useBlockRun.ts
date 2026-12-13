import { useRef, useState } from 'react';

import { answerQuestion, nextQuestion, startBlockRun, type BlockRunState } from '@/domain/blockRun';
import type { Block } from '@/domain/schemas';
import { useServices } from '@/lib/services';
import { newUuid } from '@/lib/uuid';

import { useCountdown } from './useCountdown';

/**
 * Lógica da questão (S07): o toque decide certo ou errado na hora pelo gabarito do bloco, sem
 * esperar a rede, e a resposta entra na fila com uuid v4 antes de qualquer envio.
 */
export function useBlockRun(block: Block) {
  const { clock, queue, sender } = useServices();
  const [state, setState] = useState<BlockRunState>(startBlockRun);
  const stateRef = useRef(state); // dois toques antes do novo render contam uma vez só
  const question = block.questions[state.index];
  const countdown = useCountdown(
    question.timeLimitSec * 1000,
    `${block.id}:${state.index}`,
    state.phase === 'question',
  );

  const update = (next: BlockRunState) => {
    stateRef.current = next;
    setState(next);
  };

  const answer = (alternativeId: string) => {
    const current = stateRef.current;
    const next = answerQuestion(block, current, {
      alternativeId,
      elapsedMs: Math.round(countdown.elapsedMs()),
      // TODO(F08-T02): ligar o streak do /me aqui. Até lá o otimista fica sem o multiplicador e
      // o servidor corrige sem piscar.
      streakActive: false,
      leftApp: false,
    });
    if (next === current) return;
    update(next);
    const given = next.answers[next.answers.length - 1];
    queue.getState().enqueue(
      {
        answerId: newUuid(),
        blockId: block.id,
        questionId: given.questionId,
        alternativeId: given.alternativeId,
        elapsedMs: given.elapsedMs,
        answeredAtClient: new Date(clock.now()).toISOString(),
        leftAppDuringQuestion: false,
      },
      given.points.total,
    );
    void sender.flush();
  };

  const next = () => update(nextQuestion(block, stateRef.current));

  return {
    question,
    index: state.index,
    phase: state.phase,
    given: state.phase === 'question' ? undefined : state.answers[state.index],
    remainingMs: countdown.remainingMs,
    answer,
    next,
  };
}
