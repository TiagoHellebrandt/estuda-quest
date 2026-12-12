import type { Flags } from '@/domain/schemas';

import { createClock, type ServerClock } from './clock';
import { createData, type MockData } from './data';
import { createDb, type Db } from './db';
import { createFaults, FAULT_KEYS, type FaultKey, type Faults } from './faults';
import { createRng, type Rng } from './rng';

export type MockOptions = { seed?: number; now?: number; faults?: 'auto' | 'off' };

export type MockCore = {
  rng: Rng;
  clock: ServerClock;
  faults: Faults;
  db: Db;
  data: MockData;
  flags: Flags;
  fired: Set<FaultKey>; // falhas de "uma vez por sessão" que já aconteceram
};

export function createMockCore(options: MockOptions = {}): MockCore {
  const rng = createRng(options.seed ?? 2026);
  const faults = createFaults(rng);
  if (options.faults === 'off') FAULT_KEYS.forEach((key) => faults.set(key, 'off'));
  return {
    rng,
    clock: createClock(options.now),
    faults,
    db: createDb(rng),
    data: createData(),
    flags: { gamification: true },
    fired: new Set(),
  };
}

/** No modo automático, a falha acontece uma vez só por sessão do mock; ligada, sempre. */
export function fireOnce(core: MockCore, key: FaultKey): boolean {
  const mode = core.faults.mode(key);
  if (mode !== 'auto') return mode === 'on';
  if (core.fired.has(key) || !core.faults.roll(key)) return false;
  core.fired.add(key);
  return true;
}
