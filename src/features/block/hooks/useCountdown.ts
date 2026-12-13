import { useCallback, useEffect, useState } from 'react';

import { useServices } from '@/lib/services';

const TICK_MS = 250;

type Run = { key: string; startedAt: number; stoppedAt: number | null };

/**
 * Contagem regressiva da questão pelo relógio injetado. Recomeça quando resetKey muda e para
 * quando running fica false (a questão foi respondida). elapsedMs() lê o relógio na hora do toque.
 */
export function useCountdown(totalMs: number, resetKey: string, running: boolean) {
  const { clock } = useServices();
  const [run, setRun] = useState<Run>(() => ({
    key: resetKey,
    startedAt: clock.now(),
    stoppedAt: null,
  }));
  const [now, setNow] = useState(run.startedAt);

  // Questão nova: recomeça já neste render, sem mostrar o tempo da anterior. É o padrão do React
  // de ajustar o estado quando a prop muda; num useEffect o tempo da questão anterior apareceria
  // por um render.
  if (run.key !== resetKey) {
    const startedAt = clock.now();
    setRun({ key: resetKey, startedAt, stoppedAt: null });
    setNow(startedAt);
  }

  useEffect(() => {
    if (!running) {
      setRun((r) => (r.stoppedAt === null ? { ...r, stoppedAt: clock.now() } : r));
      return undefined;
    }
    const id = setInterval(() => setNow(clock.now()), TICK_MS);
    return () => clearInterval(id);
  }, [running, clock]);

  const { startedAt, stoppedAt } = run;
  const elapsedMs = useCallback(() => clock.now() - startedAt, [clock, startedAt]);
  const remainingMs = Math.max(0, totalMs - ((stoppedAt ?? now) - startedAt));
  return { remainingMs, elapsedMs };
}
