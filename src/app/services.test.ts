import { ME_KEY } from '@/api/me';
import { Block, type AnswerRequest } from '@/domain/schemas';
import { MISSIONS_KEY } from '@/features/missions/hooks/useMissions';
import { RANKING_KEY } from '@/features/ranking/hooks/useRanking';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { createTestServices, type TestServices } from '../../test/utils';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const ANSWER_ID = '3f1c2d4e-5a6b-4c7d-8e9f-000000000001';
const KEYS = [ME_KEY, RANKING_KEY, [...MISSIONS_KEY, 'today', '2026-12-12']] as const;

async function signedIn(): Promise<TestServices> {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  // dados já em cache, como depois de abrir o perfil, o ranking e as missões
  for (const key of KEYS) services.queryClient.setQueryData(key, { cached: true });
  return services;
}

const invalidated = (services: TestServices) =>
  KEYS.map((key) => services.queryClient.getQueryState(key)?.isInvalidated);

async function answerOne(services: TestServices) {
  const block = await services.http.request({ method: 'GET', path: '/blocks/next', schema: Block });
  const q = block.questions[0];
  const answer: AnswerRequest = {
    answerId: ANSWER_ID,
    blockId: block.id,
    questionId: q.id,
    alternativeId: q.correctAlternativeId,
    elapsedMs: 12_000,
    answeredAtClient: new Date(NOW).toISOString(),
    leftAppDuringQuestion: false,
  };
  services.queue.getState().enqueue(answer, 15);
  await services.sender.flush();
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

describe('fila vazia atualiza me, ranking e missões (DATA-API, envio da fila, passo 6)', () => {
  it('depois de enviar as respostas, invalida os três de uma vez', async () => {
    const services = await signedIn();
    await answerOne(services);
    expect(services.queue.getState().queue.items).toEqual([]);
    expect(invalidated(services)).toEqual([true, true, true]);
  });

  it('sem nada para enviar, não busca de novo', async () => {
    const services = await signedIn();
    await services.sender.flush();
    expect(invalidated(services)).toEqual([false, false, false]);
  });
});
