import { missionProgress, pickMissions } from './missions';
import type { Mission } from './schemas';

const mission = (id: string, kind: Mission['kind'], target: number): Mission => ({
  id,
  kind,
  title: `Missão ${id}`,
  target,
  rewardXp: 50,
});
const fallback: Mission[] = [
  mission('default-1', 'ANSWER_QUESTIONS', 10),
  mission('default-2', 'CORRECT_ANSWERS', 5),
  mission('default-3', 'COMPLETE_BLOCKS', 1),
];
const today = '2026-12-12';
const fromServer = {
  day: today,
  missions: [
    mission('m1', 'ANSWER_QUESTIONS', 15),
    mission('m2', 'FAST_CORRECT', 3),
    mission('m3', 'COMPLETE_BLOCKS', 2),
  ],
};

describe('pickMissions', () => {
  it('missões válidas do dia vêm do servidor', () => {
    expect(pickMissions(fromServer, today, fallback)).toEqual({
      missions: fromServer.missions,
      source: 'server',
    });
  });

  it('campo fora do schema vira as padrão', () => {
    const raw = {
      ...fromServer,
      missions: [{ ...fromServer.missions[0], bonusCoins: 5 }, ...fromServer.missions.slice(1)],
    };
    expect(pickMissions(raw, today, fallback)).toEqual({ missions: fallback, source: 'default' });
  });

  it('meta impossível vira as padrão', () => {
    const raw = {
      ...fromServer,
      missions: [mission('m1', 'ANSWER_QUESTIONS', 500), ...fromServer.missions.slice(1)],
    };
    expect(pickMissions(raw, today, fallback).source).toBe('default');
    const negative = {
      ...fromServer,
      missions: [mission('m1', 'COMPLETE_BLOCKS', -1), ...fromServer.missions.slice(1)],
    };
    expect(pickMissions(negative, today, fallback).source).toBe('default');
  });

  it('missões de outro dia viram as padrão', () => {
    expect(pickMissions({ ...fromServer, day: '2026-12-11' }, today, fallback).source).toBe(
      'default',
    );
  });

  it('resposta que nem é objeto vira as padrão', () => {
    expect(pickMissions('erro', today, fallback).source).toBe('default');
    expect(pickMissions(null, today, fallback).source).toBe('default');
  });
});

describe('missionProgress', () => {
  const stats = { day: today, answered: 12, correct: 4, fastCorrect: 1, blocksCompleted: 2 };

  it('o progresso sai das estatísticas do dia', () => {
    expect(missionProgress(mission('a', 'ANSWER_QUESTIONS', 15), stats)).toEqual({
      value: 12,
      done: false,
    });
    expect(missionProgress(mission('b', 'CORRECT_ANSWERS', 4), stats)).toEqual({
      value: 4,
      done: true,
    });
    expect(missionProgress(mission('c', 'FAST_CORRECT', 3), stats)).toEqual({
      value: 1,
      done: false,
    });
  });

  it('o valor não passa da meta', () => {
    expect(missionProgress(mission('d', 'COMPLETE_BLOCKS', 1), stats)).toEqual({
      value: 1,
      done: true,
    });
  });
});
