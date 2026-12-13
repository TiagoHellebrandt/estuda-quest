import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { createTestServices, TestProviders, type TestServices } from '../../../../test/utils';
import { RANKING_PER_PAGE, useRanking } from './useRanking';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

function wrapperFor(services: TestServices) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <TestProviders services={services}>{children}</TestProviders>;
  };
}

async function setup() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  const hook = await renderHook(() => useRanking(), { wrapper: wrapperFor(services) });
  await waitFor(() => expect(hook.result.current.data).toBeDefined());
  return hook;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  // Mais de duas páginas de alunos com pontos, para existir a página 2.
  getMock()
    .db.users()
    .forEach((u, i) => {
      u.weekPoints = (i + 1) * 6;
    });
});

describe('useRanking (R05)', () => {
  it('aluno repetido entre páginas aparece uma vez', async () => {
    const { result } = await setup();
    const page1 = result.current.data!.items;
    expect(page1).toHaveLength(RANKING_PER_PAGE);
    const lastOfPage1 = page1[page1.length - 1].userId;

    // Entre a página 1 e a 2, um aluno de mais abaixo passa para o 1º lugar:
    // o último da página 1 desce e volta na página 2.
    getMock().faults.set('rankingShift', 'on');
    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() => expect(result.current.data!.items.length).toBeGreaterThan(page1.length));

    const ids = result.current.data!.items.map((i) => i.userId);
    expect(ids.filter((id) => id === lastOfPage1)).toHaveLength(1);
    expect(new Set(ids).size).toBe(ids.length);
    // as duas páginas trouxeram 2 × perPage linhas, uma delas repetida
    expect(ids).toHaveLength(2 * RANKING_PER_PAGE - 1);
    expect(result.current.data!.items.map((i) => i.position)).toEqual(
      ids.map((_, index) => index + 1),
    );
  });

  it('a minha linha vem do campo me da resposta mais nova', async () => {
    const { result } = await setup();
    expect(result.current.data!.me).toMatchObject({ displayName: 'Você', weekPoints: 6 });
  });

  it('para quando já trouxe todos os alunos', async () => {
    const { result } = await setup();
    const total = getMock().db.users().length;
    while (result.current.hasNextPage) {
      await act(async () => {
        await result.current.fetchNextPage();
      });
    }
    expect(result.current.data!.items).toHaveLength(total);
  });
});
