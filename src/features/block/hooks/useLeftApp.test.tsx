import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { useLeftApp } from './useLeftApp';

type Listener = (state: AppStateStatus) => void;
let listeners: Listener[] = [];

beforeEach(() => {
  listeners = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    listeners.push(listener as Listener);
    return { remove: () => (listeners = listeners.filter((l) => l !== listener)) };
  });
});
afterEach(() => jest.restoreAllMocks());

const goTo = (state: AppStateStatus) => act(() => listeners.forEach((l) => l(state)));

describe('useLeftApp', () => {
  it('fica true quando o aluno sai do app durante a questão e volta', async () => {
    const { result } = await renderHook(() => useLeftApp('q1', true));
    expect(result.current).toBe(false);
    await goTo('background');
    await goTo('active');
    expect(result.current).toBe(true);
  });

  it('a questão nova começa sem a marca', async () => {
    const { result, rerender } = await renderHook(
      ({ key }: { key: string }) => useLeftApp(key, true),
      { initialProps: { key: 'q1' } },
    );
    await goTo('background');
    await goTo('active');
    expect(result.current).toBe(true);
    await rerender({ key: 'q2' });
    expect(result.current).toBe(false);
  });

  it('responder a questão (watching false) mantém a marca e para de observar', async () => {
    const { result, rerender } = await renderHook(
      ({ watching }: { watching: boolean }) => useLeftApp('q1', watching),
      { initialProps: { watching: true } },
    );
    await goTo('background');
    await goTo('active');
    await rerender({ watching: false });
    expect(result.current).toBe(true);
    expect(listeners).toHaveLength(0);
  });

  it('fora da questão (já respondida), sair do app não marca nada', async () => {
    const { result } = await renderHook(() => useLeftApp('q1', false));
    await goTo('background');
    await goTo('active');
    expect(result.current).toBe(false);
  });
});
