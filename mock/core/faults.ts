import type { Rng } from './rng';

// Falhas do PDF e as duas da defesa. Cada uma tem chance no modo "auto" e uma chave no painel.
export const FAULT_RATES = {
  answers500: 0.1, // POST /answers responde 500 depois de gravar
  rankingShift: 0.5, // GET /ranking: um aluno muda de posição entre as páginas
  token401: 1, // o token vence na 3ª resposta do primeiro bloco
  missionsInvalid: 0.25, // GET /missions/today com campo a mais ou meta impossível
  hintStall: 0.1, // POST /ai/hint para de mandar pedaços
  hintBrokenJson: 0.1, // POST /ai/hint manda uma linha quebrada
  offline: 0, // "Simular sem internet": só pelo painel
} as const;

export type FaultKey = keyof typeof FAULT_RATES;
export type FaultMode = 'auto' | 'on' | 'off';
export const FAULT_KEYS = Object.keys(FAULT_RATES) as FaultKey[];

export type Faults = {
  roll: (key: FaultKey) => boolean;
  set: (key: FaultKey, mode: FaultMode) => void;
  mode: (key: FaultKey) => FaultMode;
};

export function createFaults(rng: Rng): Faults {
  const modes = new Map<FaultKey, FaultMode>();
  const mode = (key: FaultKey) => modes.get(key) ?? 'auto';
  return {
    mode,
    set: (key, value) => {
      modes.set(key, value);
    },
    roll: (key) => {
      const current = mode(key);
      if (current !== 'auto') return current === 'on';
      return rng.chance(FAULT_RATES[key]);
    },
  };
}
