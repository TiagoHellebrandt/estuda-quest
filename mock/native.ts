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
  if (__DEV__) {
    exposeDemoXp();
    exposeDemoStreak();
  }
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

/**
 * Só em desenvolvimento: o `npm run screens` põe o aluno de demonstração no streak dos protótipos.
 * O relógio do mock vai para sexta, 11/12/2026, 12h de Brasília (o dia do Perfil.dc.html).
 * - lit: 6 dias (sábado 5 e segunda a sexta), hoje contado, nível 4 com 460/500 XP (Perfil);
 * - lost: respondeu na semana passada e nada desde sábado 5: streak perdido (StreakPerdido).
 * O app continua lendo tudo pelo /me; nada aqui muda regra.
 */
function exposeDemoStreak() {
  const FRIDAY_NOON_SP = Date.parse('2026-12-11T15:00:00.000Z');
  const days = (list: string[]) => new Set(list.map((d) => `2026-12-${d}`));
  (globalThis as { estudaDemoStreak?: (preset: 'lit' | 'lost') => void }).estudaDemoStreak = (
    preset,
  ) => {
    const mock = getMock();
    const user = mock.db.findUserByEmail(DEMO_EMAIL);
    if (!user) return;
    mock.clock.set(FRIDAY_NOON_SP);
    if (preset === 'lit') {
      user.activeDays = days(['05', '07', '08', '09', '10', '11']);
      user.questionsAnswered = 78;
      user.weekPoints = 1318;
      user.xp = 1360;
    } else {
      user.activeDays = days(['01', '02', '03', '04', '05']);
      user.questionsAnswered = 60;
    }
  };
}
