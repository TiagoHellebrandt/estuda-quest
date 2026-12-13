import { act, fireEvent, screen } from '@testing-library/react-native';

import type { HintOutcome, HintSource, HintStreamOptions } from '@/api/hintStream';
import type { HintRequest } from '@/domain/schemas';

import { createTestServices, renderWithServices } from '../../../../test/utils';
import { HintPanel } from './HintPanel';

const REQUEST: HintRequest = {
  questionId: 'q-1',
  alternativeId: 'q-1-b',
  answerId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000001',
};
const QUOTA = { used: 1, limit: 3, resetsAt: '2026-12-13T03:00:00.000Z' };

/** Fonte de dica controlada pelo teste: manda pedaços e decide o fim. */
function fakeSource() {
  const calls: { req: HintRequest; options: HintStreamOptions }[] = [];
  let finish: (outcome: HintOutcome) => void = () => undefined;
  const source: HintSource = {
    stream: (req, options = {}) =>
      new Promise<HintOutcome>((resolve) => {
        calls.push({ req, options });
        finish = resolve;
        options.signal?.addEventListener('abort', () => resolve({ kind: 'stopped' }));
      }),
  };
  const last = () => calls[calls.length - 1];
  return {
    source,
    calls,
    text: (text: string) => act(async () => last().options.onText?.(text)),
    end: (outcome: HintOutcome) => act(async () => finish(outcome)),
  };
}

async function open(fake: ReturnType<typeof fakeSource>) {
  const services = { ...createTestServices(), hints: fake.source };
  await renderWithServices(<HintPanel request={REQUEST} />, services);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver uma dica para esta questão' }));
}

describe('Dica dentro da questão (S08)', () => {
  it('o texto chega aos pedaços com o botão Parar e fica inteiro no fim', async () => {
    const fake = fakeSource();
    await open(fake);
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0].req).toEqual(REQUEST);
    expect(screen.queryByRole('button', { name: 'Ver uma dica para esta questão' })).toBeNull();

    await fake.text('Um subnível p tem ');
    expect(screen.getByText('Um subnível p tem')).toBeOnTheScreen();
    expect(screen.getByText('Escrevendo…')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Parar a dica' })).toBeOnTheScreen();

    const full = 'Um subnível p tem 3 orbitais, e cada orbital comporta 2 elétrons.';
    await fake.text(full);
    await fake.end({ kind: 'done', hintId: 'h-1', quota: QUOTA, text: full });
    expect(screen.getByText(full)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
    expect(screen.queryByText('Escrevendo…')).toBeNull();
  });

  it('Parar cancela o pedido e não deixa a dica pela metade', async () => {
    const fake = fakeSource();
    await open(fake);
    await fake.text('Um subnível p tem ');

    await fireEvent.press(screen.getByRole('button', { name: 'Parar a dica' }));
    expect(fake.calls[0].options.signal?.aborted).toBe(true);
    expect(screen.queryByText('Um subnível p tem')).toBeNull();
    expect(screen.getByText('Você parou a dica.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
  });

  it('quando a dica falha, o texto parcial dá lugar à dica padrão', async () => {
    const fake = fakeSource();
    await open(fake);
    await fake.text('Um subnível p tem ');

    await fake.end({ kind: 'fallback', reason: 'brokenJson' });
    expect(screen.queryByText('Um subnível p tem')).toBeNull();
    expect(
      screen.getByText(
        'Releia o enunciado com calma e descarte primeiro as alternativas que contradizem o que ele diz.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
  });
});
