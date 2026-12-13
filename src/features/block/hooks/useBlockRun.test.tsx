import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { meQuery } from '@/api/me';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import { createTestServices, TestProviders, type TestServices } from '../../../../test/utils';
import { useBlockRun } from './useBlockRun';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

function wrapperFor(services: TestServices) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <TestProviders services={services}>{children}</TestProviders>;
  };
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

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

  it('com streak ativo no /me, o otimista já leva o ×1,2 (15 vira 18)', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.activeDays = new Set(['2026-12-11']);
    const services = createTestServices({ clock: { now: () => NOW } });
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    // O /me já está no cache ao montar: o primeiro render tem o streak do servidor.
    await services.queryClient.fetchQuery(meQuery(services.http));
    const block = getMock().data.blocks.find((b) => b.index === 1)!;
    const { result } = await renderHook(() => useBlockRun(block), {
      wrapper: wrapperFor(services),
    });
    setDeviceOnline(false); // a resposta fica na fila com o valor otimista
    services.network.set(false);

    const correct = block.questions[0].correctAlternativeId;
    await act(async () => result.current.answer(correct));

    const { pending } = services.queue.getState().totals;
    expect(Object.values(pending)).toEqual([18]);
  });
});
