import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { QUERY_STORAGE_KEY } from '@/lib/queryPersistence';
import { createMemorySecureStorage } from '@/lib/secureStorage';
import { createMemoryStorage } from '@/lib/storage';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import { createTestServices, TestProviders, type TestServices } from '../../../../test/utils';
import { blockKey, useBlock } from './useBlock';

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

describe('useBlock', () => {
  it('ao abrir o baú, o próximo bloco já está no cache', async () => {
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const { result } = await renderHook(() => useBlock(null), { wrapper: wrapperFor(services) });

    await waitFor(() => expect(result.current.data).toBeDefined());
    const block = result.current.data!;
    expect(block.index).toBe(1);
    await waitFor(() =>
      expect(services.queryClient.getQueryData(blockKey(block.id))).toMatchObject({ index: 2 }),
    );
  });

  it('os dois blocos ficam no disco e abrem sem internet num app reaberto', async () => {
    const storage = createMemoryStorage();
    const secure = createMemorySecureStorage();
    const services = createTestServices({ storage, secure });
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const first = await renderHook(() => useBlock(null), { wrapper: wrapperFor(services) });
    await waitFor(() => expect(first.result.current.data).toBeDefined());
    const block = first.result.current.data!;
    await waitFor(async () => {
      const saved = (await storage.getItem(QUERY_STORAGE_KEY)) ?? '';
      expect(saved).toContain(block.id);
      expect(saved).toContain('"index":2');
    });
    await first.unmount();

    setDeviceOnline(false);
    const reopened = createTestServices({ storage, secure });
    reopened.network.set(false);
    const current = await renderHook(() => useBlock(null), { wrapper: wrapperFor(reopened) });
    await waitFor(() => expect(current.result.current.data?.id).toBe(block.id));
    const next = await renderHook(() => useBlock(block.id), { wrapper: wrapperFor(reopened) });
    await waitFor(() => expect(next.result.current.data?.index).toBe(2));
  });
});
