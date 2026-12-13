import { act, fireEvent, screen } from '@testing-library/react-native';

import { Block, type AnswerRequest } from '@/domain/schemas';
import { createMemoryStorage, type KeyValueStorage } from '@/lib/storage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, renderWithServices, type TestServices } from '../../../../test/utils';
import { AchievementCelebration } from './AchievementCelebration';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const ANSWER_ID = '0b9f6c7e-2d4a-4f1b-8c3e-5a6d7e8f9a0b';
const TITLE = 'Conquista desbloqueada!';

function answerOf(block: Block): AnswerRequest {
  const question = block.questions[0];
  return {
    answerId: ANSWER_ID,
    blockId: block.id,
    questionId: question.id,
    alternativeId: question.correctAlternativeId,
    elapsedMs: 12_000,
    answeredAtClient: new Date(NOW).toISOString(),
    leftAppDuringQuestion: false,
  };
}

async function open(storage: KeyValueStorage = createMemoryStorage()) {
  const clock = { t: NOW, now: () => clock.t };
  const services = createTestServices({ storage, clock });
  await services.queue.persist.rehydrate();
  await services.celebrated.persist.rehydrate();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  const block = await services.http.request({ method: 'GET', path: '/blocks/next', schema: Block });
  await renderWithServices(<AchievementCelebration />, services);
  return { services, clock, answer: answerOf(block) };
}

/** Põe a resposta na fila e envia, como o bloco faz. */
async function send(services: TestServices, answer: AnswerRequest) {
  await act(async () => {
    services.queue.getState().enqueue(answer, 15);
    await services.sender.flush();
  });
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  getMock().db.findUserByEmail(DEMO_EMAIL)!.questionsAnswered = 99;
});

describe('Conquista desbloqueada (S11)', () => {
  it('a centésima questão anima a conquista, que fecha no Continuar', async () => {
    const { services, answer } = await open();
    await send(services, answer);
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    expect(screen.getByText('100 questões')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar a conquista' }));
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('resposta repetida (replayed) não anima de novo', async () => {
    const { services, answer } = await open();
    await send(services, answer);
    await fireEvent.press(await screen.findByRole('button', { name: 'Fechar a conquista' }));

    await send(services, answer); // o servidor responde replayed: true com a mesma conquista
    expect(services.queue.getState().queue.items).toEqual([]);
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('com 500 depois de gravar, o retry anima uma vez só', async () => {
    const { services, clock, answer } = await open();
    getMock().faults.set('answers500', 'on');
    await send(services, answer);
    expect(screen.queryByText(TITLE)).toBeNull();

    getMock().faults.set('answers500', 'off');
    clock.t += 5_000;
    await act(() => services.sender.flush());
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar a conquista' }));

    await send(services, answer);
    expect(screen.queryByText(TITLE)).toBeNull();
  });

  it('depois de reabrir o app, a resposta repetida também não anima', async () => {
    const storage = createMemoryStorage();
    const first = await open(storage);
    await send(first.services, first.answer);
    expect(await screen.findByText(TITLE)).toBeOnTheScreen();
    screen.unmount();

    const reopened = await open(storage);
    await send(reopened.services, first.answer);
    expect(screen.queryByText(TITLE)).toBeNull();
  });
});
