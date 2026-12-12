/** Porta do relógio do aparelho (ms). Os testes passam um relógio falso. */
export type Clock = { now: () => number };

export const systemClock: Clock = { now: () => Date.now() };

/** Agenda uma chamada e devolve como cancelar. Os testes só registram o atraso. */
export type SetTimer = (fn: () => void, ms: number) => () => void;

export const systemTimer: SetTimer = (fn, ms) => {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
};
