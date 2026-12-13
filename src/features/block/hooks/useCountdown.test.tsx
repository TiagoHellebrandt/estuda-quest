import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createTestServices, TestProviders } from '../../../../test/utils';
import { useCountdown } from './useCountdown';

const TOTAL_MS = 30_000;

/** Relógio falso dos serviços e o tique pelo timer falso do jest. */
function setup() {
  let now = Date.parse('2026-12-12T15:00:00.000Z');
  const services = createTestServices({ clock: { now: () => now } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TestProviders services={services}>{children}</TestProviders>
  );
  const advance = async (ms: number) => {
    now += ms;
    await act(async () => jest.advanceTimersByTime(ms));
  };
  return { wrapper, advance };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('useCountdown', () => {
  it('desce a cada tique pelo relógio injetado', async () => {
    const { wrapper, advance } = setup();
    const { result } = await renderHook(() => useCountdown(TOTAL_MS, 'q1', true), { wrapper });
    expect(result.current.remainingMs).toBe(TOTAL_MS);
    await advance(1_000);
    expect(result.current.remainingMs).toBe(TOTAL_MS - 1_000);
    expect(result.current.elapsedMs()).toBe(1_000);
  });

  it('para quando a questão é respondida (running false)', async () => {
    const { wrapper, advance } = setup();
    const { result, rerender } = await renderHook(
      ({ running }: { running: boolean }) => useCountdown(TOTAL_MS, 'q1', running),
      { wrapper, initialProps: { running: true } },
    );
    await advance(2_000);
    await rerender({ running: false });
    await advance(5_000);
    expect(result.current.remainingMs).toBe(TOTAL_MS - 2_000);
  });

  it('recomeça do total na questão nova', async () => {
    const { wrapper, advance } = setup();
    const { result, rerender } = await renderHook(
      ({ key, running }: { key: string; running: boolean }) => useCountdown(TOTAL_MS, key, running),
      { wrapper, initialProps: { key: 'q1', running: true } },
    );
    await advance(3_000);
    await rerender({ key: 'q1', running: false });
    await rerender({ key: 'q2', running: true });
    expect(result.current.remainingMs).toBe(TOTAL_MS);
    expect(result.current.elapsedMs()).toBe(0);
    await advance(1_000);
    expect(result.current.remainingMs).toBe(TOTAL_MS - 1_000);
  });

  it('não passa de zero', async () => {
    const { wrapper, advance } = setup();
    const { result } = await renderHook(() => useCountdown(TOTAL_MS, 'q1', true), { wrapper });
    await advance(TOTAL_MS + 5_000);
    expect(result.current.remainingMs).toBe(0);
  });
});
