import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ReduceMotionPreference, useReduceMotion } from './useReduceMotion';

describe('useReduceMotion', () => {
  it('a chave do app liga o "reduzir movimento" mesmo com o sistema desligado', async () => {
    const off = await renderHook(() => useReduceMotion());
    expect(off.result.current).toBe(false);
    const on = await renderHook(() => useReduceMotion(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ReduceMotionPreference value={true}>{children}</ReduceMotionPreference>
      ),
    });
    expect(on.result.current).toBe(true);
  });
});
