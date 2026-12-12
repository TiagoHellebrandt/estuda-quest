import { act, renderHook } from '@testing-library/react-native';

import * as motion from '../../../ui/useReduceMotion';
import { useWalker } from './useWalker';

const STEP = 150;

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('useWalker', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('começa parado na partida, de frente', async () => {
    const { result } = await renderHook(() => useWalker({ x: 1, y: 1 }, STEP));
    expect(result.current.position).toEqual({ x: 1, y: 1 });
    expect(result.current.facing).toBe('down');
    expect(result.current.walking).toBe(false);
  });

  it('anda uma casa por passo, virando para o lado do passo, e avisa ao chegar', async () => {
    const onArrive = jest.fn();
    const { result } = await renderHook(() => useWalker({ x: 1, y: 1 }, STEP));
    await act(async () => {
      result.current.walk(
        [
          { x: 2, y: 1 },
          { x: 2, y: 2 },
        ],
        onArrive,
      );
    });
    expect(result.current.walking).toBe(true);
    expect(result.current.facing).toBe('right');
    expect(result.current.position).toEqual({ x: 2, y: 1 });

    await advance(STEP);
    expect(result.current.facing).toBe('down');
    expect(result.current.position).toEqual({ x: 2, y: 2 });
    expect(onArrive).not.toHaveBeenCalled();

    await advance(STEP);
    expect(onArrive).toHaveBeenCalledTimes(1);
    expect(result.current.walking).toBe(false);
  });

  it('caminho vazio: já chegou', async () => {
    const onArrive = jest.fn();
    const { result } = await renderHook(() => useWalker({ x: 1, y: 1 }, STEP));
    await act(async () => {
      result.current.walk([], onArrive);
    });
    expect(onArrive).toHaveBeenCalledTimes(1);
    expect(result.current.walking).toBe(false);
  });

  it('um toque novo troca o destino; o aviso da caminhada antiga não chega', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const { result } = await renderHook(() => useWalker({ x: 0, y: 0 }, STEP));
    await act(async () => {
      result.current.walk(
        [
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 3, y: 0 },
        ],
        first,
      );
    });
    await act(async () => {
      result.current.walk([{ x: 1, y: 1 }], second);
    });
    await advance(STEP * 5);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(result.current.position).toEqual({ x: 1, y: 1 });
  });

  it('com "reduzir movimento", vai direto ao fim, já virado, e avisa na hora', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onArrive = jest.fn();
    const { result } = await renderHook(() => useWalker({ x: 1, y: 1 }, STEP));
    await act(async () => {
      result.current.walk(
        [
          { x: 1, y: 2 },
          { x: 0, y: 2 },
        ],
        onArrive,
      );
    });
    expect(result.current.position).toEqual({ x: 0, y: 2 });
    expect(result.current.facing).toBe('left');
    expect(onArrive).toHaveBeenCalledTimes(1);
    expect(result.current.walking).toBe(false);
  });
});
