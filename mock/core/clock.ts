// Relógio do servidor simulado. Sem valor fixo, anda com o relógio real; os testes fixam e adiantam.
export type ServerClock = {
  now: () => number;
  iso: () => string;
  set: (ms: number) => void;
  advance: (ms: number) => void;
};

export function createClock(fixedAt?: number): ServerClock {
  let offset = fixedAt === undefined ? 0 : fixedAt - Date.now();
  let frozen = fixedAt;
  const now = () => (frozen === undefined ? Date.now() + offset : frozen);
  return {
    now,
    iso: () => new Date(now()).toISOString(),
    set: (ms) => {
      if (frozen === undefined) offset = ms - Date.now();
      else frozen = ms;
    },
    advance: (ms) => {
      if (frozen === undefined) offset += ms;
      else frozen += ms;
    },
  };
}
