import { NavigationContainer } from '@react-navigation/native';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import type { Services } from '@/lib/services';

import { linking } from './linking';
import { OfflineGate } from './OfflineGate';
import { Providers } from './Providers';
import { RootNavigator } from './RootNavigator';

/** Providers e navegação. Recebe os serviços prontos: o App passa os reais, o teste os de teste. */
export function AppRoot({ services }: { services: Services }) {
  useEffect(() => {
    services.auth.restore().catch((error: unknown) => {
      services.reporter.report(error, { where: 'restore' });
      services.session.getState().signOut();
    });
  }, [services]);

  // Fila: reidrata do disco e envia ao abrir, ao voltar para a frente e quando a rede volta.
  // As conquistas celebradas reidratam antes do envio, para a resposta repetida não animar.
  useEffect(() => {
    const flush = () => void services.sender.flush();
    void Promise.all([
      services.queue.persist.rehydrate(),
      services.celebrated.persist.rehydrate(),
    ]).then(flush);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') flush();
    });
    const unsubscribe = services.network.subscribe((online) => {
      if (online) flush();
    });
    return () => {
      appState.remove();
      unsubscribe();
    };
  }, [services]);

  return (
    <Providers services={services}>
      <OfflineGate>
        <NavigationContainer linking={linking}>
          <RootNavigator />
        </NavigationContainer>
      </OfflineGate>
    </Providers>
  );
}
