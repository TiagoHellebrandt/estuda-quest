import { act, screen } from '@testing-library/react-native';

import { createTestServices, renderWithServices } from '../../../../test/utils';
import { PointsCounter } from './PointsCounter';

const answerId = '3f1c2d4e-5a6b-4c7d-8e9f-000000000001';
const answer = {
  answerId,
  blockId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000002',
  questionId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000101',
  alternativeId: 'q1-B',
  elapsedMs: 12_000,
  answeredAtClient: '2026-12-12T15:00:00.000Z',
  leftAppDuringQuestion: false,
};

function shown(): number {
  const text = screen.getByTestId('animated-number').props.children as string;
  return Number(text.replace(/\./g, ''));
}

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('PointsCounter', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('mostra os confirmados mais os pendentes da fila', async () => {
    const services = createTestServices();
    services.queue
      .getState()
      .setConfirmed({ totalPoints: 100, weekPoints: 40, questionsAnswered: 10 });
    services.queue.getState().enqueue(answer, 18);
    await renderWithServices(<PointsCounter />, services);
    expect(shown()).toBe(118);
    expect(screen.getByLabelText('118 pontos')).toBeOnTheScreen();
  });

  it('o número sobe na hora com o otimista e, se o servidor decidir menos, desce sem passar por zero', async () => {
    const services = createTestServices();
    services.queue
      .getState()
      .setConfirmed({ totalPoints: 100, weekPoints: 40, questionsAnswered: 10 });
    await renderWithServices(<PointsCounter />, services);
    const node = screen.getByTestId('animated-number');

    await act(async () => services.queue.getState().enqueue(answer, 18));
    await advance(400);
    expect(shown()).toBe(118);

    await act(async () =>
      services.queue
        .getState()
        .confirm(answerId, { totalPoints: 112, weekPoints: 52, questionsAnswered: 11 }),
    );
    for (let t = 0; t < 400; t += 16) {
      await advance(16);
      expect(shown()).toBeGreaterThanOrEqual(112);
      expect(shown()).toBeLessThanOrEqual(118);
    }
    expect(shown()).toBe(112);
    expect(screen.getByTestId('animated-number')).toBe(node); // não desmontou
  });
});
