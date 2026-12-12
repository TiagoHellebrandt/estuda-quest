// Gerador com semente fixa (mulberry32): a mesma semente repete as mesmas falhas e os mesmos dados.
export type Rng = {
  next: () => number; // [0, 1)
  between: (min: number, max: number) => number; // inteiro, pontas incluídas
  chance: (probability: number) => boolean;
  pick: <T>(list: readonly T[]) => T;
  uuid: () => string; // uuid v4 a partir da semente
};

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const hex = (length: number) =>
    Array.from({ length }, () => between(0, 15).toString(16)).join('');
  return {
    next,
    between,
    chance: (probability) => next() < probability,
    pick: (list) => list[between(0, list.length - 1)],
    uuid: () => `${hex(8)}-${hex(4)}-4${hex(3)}-${'89ab'[between(0, 3)]}${hex(3)}-${hex(12)}`,
  };
}
