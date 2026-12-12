import type { Flags } from '@/domain/schemas';

import { createClock, type ServerClock } from './clock';
import { createData, type MockData } from './data';
import { createDb, type Db } from './db';
import { createFaults, FAULT_KEYS, type Faults } from './faults';
import { createRng, type Rng } from './rng';

export type MockOptions = { seed?: number; now?: number; faults?: 'auto' | 'off' };

export type MockCore = {
  rng: Rng;
  clock: ServerClock;
  faults: Faults;
  db: Db;
  data: MockData;
  flags: Flags;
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
  };
}
