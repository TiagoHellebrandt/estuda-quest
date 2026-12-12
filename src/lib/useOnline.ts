import { useSyncExternalStore } from 'react';

import { useServices } from './services';

/** true quando o aparelho tem rede, pela porta de rede dos serviços. */
export function useOnline(): boolean {
  const { network } = useServices();
  return useSyncExternalStore(network.subscribe, network.isOnline);
}
