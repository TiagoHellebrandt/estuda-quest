// MSW dentro do app (msw/native): os mesmos handlers do Jest, sem servidor nem rede.
import 'react-native-url-polyfill/auto';
import 'fast-text-encoding';

import NetInfo from '@react-native-community/netinfo';
import { setupServer } from 'msw/native';

import { handlers } from './msw';
import { setDeviceOnline } from './offline';

export function startMockServer() {
  const server = setupServer(...handlers);
  server.listen({ onUnhandledRequest: 'bypass' });
  NetInfo.addEventListener((state) => setDeviceOnline(state.isConnected !== false));
  return server;
}
