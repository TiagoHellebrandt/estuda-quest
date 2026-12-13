import type { FaultSwitchboard } from '@/features/faults/screens/FaultPanelScreen';

import { FAULT_KEYS, type FaultKey } from '../../mock/core/faults';
import { getMock } from '../../mock/msw';

const isFaultKey = (key: string): key is FaultKey => (FAULT_KEYS as string[]).includes(key);

/**
 * O painel de falhas ligado ao mock do app. Lê o getMock() a cada chamada, porque o mock pode ser
 * trocado (resetMock) depois de o painel abrir.
 */
export const mockFaultBoard: FaultSwitchboard = {
  keys: FAULT_KEYS,
  mode: (key) => (isFaultKey(key) ? getMock().faults.mode(key) : 'auto'),
  set: (key, mode) => {
    if (isFaultKey(key)) getMock().faults.set(key, mode);
  },
};
