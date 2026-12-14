// MSW dentro do app (msw/native): os mesmos handlers do Jest, sem servidor nem rede.
import 'react-native-url-polyfill/auto';
import 'fast-text-encoding';

import NetInfo from '@react-native-community/netinfo';
import { setupServer } from 'msw/native';

import { DEMO_EMAIL } from './core/db';
import { getMock, handlers } from './msw';
import { setDeviceOnline } from './offline';

export function startMockServer() {
  const server = setupServer(...handlers);
  server.listen({ onUnhandledRequest: 'bypass' });
  NetInfo.addEventListener((state) => setDeviceOnline(state.isConnected !== false));
  if (__DEV__) exposeDemoXp();
  return server;
}

/**
 * Só em desenvolvimento: o `npm run screens` muda o XP do aluno de demonstração para chegar ao
 * Subiu de nível (S13) sem responder dezenas de questões. O app continua lendo o nível pelo /me.
 */
function exposeDemoXp() {
  (globalThis as { estudaDemoXp?: (xp: number) => void }).estudaDemoXp = (xp) => {
    const user = getMock().db.findUserByEmail(DEMO_EMAIL);
    if (user) user.xp = xp;
  };
}
