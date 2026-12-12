import { createClock } from './clock';
import { createDb } from './db';
import { createFaults, FAULT_KEYS } from './faults';
import { createRng } from './rng';

describe('createRng', () => {
  it('mesma semente dá a mesma sequência', () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    expect(seqA).toEqual(seqB);
    expect(seqA.every((n) => n >= 0 && n < 1)).toBe(true);
  });

  it('semente diferente dá outra sequência', () => {
    const a = createRng(1);
    const b = createRng(2);
    expect(Array.from({ length: 5 }, () => a.next())).not.toEqual(
      Array.from({ length: 5 }, () => b.next()),
    );
  });

  it('between fica dentro do intervalo, com as pontas', () => {
    const rng = createRng(7);
    const values = Array.from({ length: 500 }, () => rng.between(60, 180));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(60);
    expect(Math.max(...values)).toBeLessThanOrEqual(180);
    expect(values.every(Number.isInteger)).toBe(true);
  });
});

describe('createFaults', () => {
  it('mesma semente sorteia as mesmas falhas', () => {
    const roll = (seed: number) => {
      const faults = createFaults(createRng(seed));
      return Array.from({ length: 50 }, () => faults.roll('answers500'));
    };
    expect(roll(9)).toEqual(roll(9));
  });

  it('o 500 do POST /answers sai perto de 10% das vezes', () => {
    const faults = createFaults(createRng(3));
    const hits = Array.from({ length: 2000 }, () => faults.roll('answers500')).filter(Boolean);
    expect(hits.length / 2000).toBeGreaterThan(0.07);
    expect(hits.length / 2000).toBeLessThan(0.13);
  });

  it('o painel força a falha ligada ou desligada', () => {
    const faults = createFaults(createRng(3));
    faults.set('answers500', 'on');
    expect(Array.from({ length: 10 }, () => faults.roll('answers500'))).toEqual(
      Array(10).fill(true),
    );
    faults.set('answers500', 'off');
    expect(Array.from({ length: 10 }, () => faults.roll('answers500'))).toEqual(
      Array(10).fill(false),
    );
    faults.set('answers500', 'auto');
    expect(faults.mode('answers500')).toBe('auto');
  });

  it('"sem internet" começa desligada e só liga pelo painel', () => {
    const faults = createFaults(createRng(3));
    expect(FAULT_KEYS).toContain('offline');
    expect(Array.from({ length: 100 }, () => faults.roll('offline')).some(Boolean)).toBe(false);
  });
});

describe('createClock', () => {
  it('relógio do servidor pode ser fixado e adiantado', () => {
    const clock = createClock(Date.parse('2026-12-12T15:00:00Z'));
    expect(clock.iso()).toBe('2026-12-12T15:00:00.000Z');
    clock.advance(90_000);
    expect(clock.iso()).toBe('2026-12-12T15:01:30.000Z');
    clock.set(Date.parse('2026-12-14T03:00:00Z'));
    expect(clock.now()).toBe(Date.parse('2026-12-14T03:00:00Z'));
  });
});

describe('createDb', () => {
  it('começa com o aluno da demonstração e outros alunos para o ranking', () => {
    const db = createDb(createRng(1));
    expect(db.findUserByEmail('aluno@estudaquest.test')).toBeDefined();
    expect(db.users().length).toBeGreaterThan(20);
  });

  it('mesma semente dá o mesmo banco', () => {
    const points = (seed: number) =>
      createDb(createRng(seed))
        .users()
        .map((u) => u.weekPoints);
    expect(points(5)).toEqual(points(5));
  });
});
