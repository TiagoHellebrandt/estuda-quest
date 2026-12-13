import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, TestProviders, type TestServices } from '../../../../test/utils';
import { useBlockRun } from './useBlockRun';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

function wrapperFor(services: TestServices) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <TestProviders services={services}>{children}</TestProviders>;
  };
}

beforeEach(() => resetMock({ seed: 2026, now: NOW, faults: 'off' }));

describe('useBlockRun', () => {
  it('dois toques antes do novo render contam uma resposta só', async () => {
    const services = createTestServices();
    services.network.set(false);
    const block = getMock().data.blocks.find((b) => b.index === 1)!;
    const { result } = await renderHook(() => useBlockRun(block), {
      wrapper: wrapperFor(services),
    });
    const [first, second] = block.questions[0].alternatives;

    await act(async () => {
      const { answer } = result.current; // a mesma função, do mesmo render, nos dois toques
      answer(first.id);
      answer(second.id);
    });

    const items = services.queue.getState().queue.items;
    expect(items).toHaveLength(1);
    expect(items[0].answer.alternativeId).toBe(first.id);
    expect(result.current.phase).not.toBe('question');
  });
});
