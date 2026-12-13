import { useCallback, useEffect, useState } from 'react';

/** Conta de `seconds` até zero, um por segundo; `start` recomeça. Zero = parado. */
export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(0);
  const running = left > 0;
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const start = useCallback(() => setLeft(seconds), [seconds]);
  return { left, start };
}
