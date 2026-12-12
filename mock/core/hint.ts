import { canRequestHint } from '@/domain/hints';
import type { HintRequest } from '@/domain/schemas';

import type { MockUser } from './db';
import type { MockCore } from './index';
import { hintQuota, serverDay } from './routes/progress';

export class MockHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const PIECE_CHARS = 24;
const STALL_MS = 60_000;

/** Quebra o texto em pedaços de até 24 caracteres, sem cortar palavra; juntos, voltam ao texto. */
export function pieces(text: string): string[] {
  const out: string[] = [];
  for (const word of text.match(/\S+\s*/g) ?? []) {
    const last = out.length - 1;
    if (last >= 0 && out[last].length + word.length <= PIECE_CHARS) out[last] += word;
    else out.push(word);
  }
  return out;
}

/**
 * Gera as linhas NDJSON da dica, como um backend com IA faria. A dica é pré-escrita (uma por
 * alternativa errada); o que o mock simula é o transporte: atraso, parada, JSON quebrado e cota.
 */
export async function* hintLines(
  core: MockCore,
  user: MockUser,
  req: HintRequest,
  signal: AbortSignal,
): AsyncGenerator<string> {
  const stored = core.db.answers.get(req.answerId);
  const wrong =
    stored?.userId === user.id &&
    stored.request.questionId === req.questionId &&
    stored.response.points.total === 0;
  if (!wrong) {
    throw new MockHttpError(409, 'HINT_NOT_ALLOWED', 'A dica aparece depois de errar');
  }
  if (!canRequestHint(hintQuota(core, user))) {
    throw new MockHttpError(429, 'HINT_LIMIT_REACHED', 'Você usou as 3 dicas de hoje');
  }
  const stall = core.faults.roll('hintStall');
  const brokenJson = core.faults.roll('hintBrokenJson');
  if (stall) await core.sleep(STALL_MS, signal); // nada chega: o app desiste em 5 s

  const day = serverDay(core);
  user.hintsUsed.set(day, (user.hintsUsed.get(day) ?? 0) + 1); // a cota conta no start
  yield JSON.stringify({ type: 'start', hintId: core.rng.uuid(), quota: hintQuota(core, user) });

  const parts = pieces(core.data.hintFor(req.questionId, req.alternativeId));
  const breakAt = Math.min(2, parts.length - 1);
  for (const [i, text] of parts.entries()) {
    await core.sleep(core.rng.between(60, 180), signal); // o botão Parar aborta aqui
    if (brokenJson && i === breakAt) {
      user.hintsUsed.set(day, (user.hintsUsed.get(day) ?? 1) - 1); // falhou depois do start
      yield '{"type":"delta","text":"faltou fechar';
      return;
    }
    yield JSON.stringify({ type: 'delta', text });
  }
  yield JSON.stringify({ type: 'end' });
}
