import NetInfo from '@react-native-community/netinfo';

import { createManualNetwork, type Network } from './network';

/** Rede pelo NetInfo do aparelho. */
export function createNetInfoNetwork(): Network {
  const network = createManualNetwork(true);
  NetInfo.addEventListener((state) => network.set(state.isConnected !== false));
  return network;
}
