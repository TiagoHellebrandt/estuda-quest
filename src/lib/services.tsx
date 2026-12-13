import type { QueryClient } from '@tanstack/react-query';
import { createContext, useContext, type ReactNode } from 'react';

import type { Auth } from '@/api/auth';
import type { HintSource } from '@/api/hintStream';
import type { HttpClient } from '@/api/httpClient';
import type { AvatarSetupStore } from '@/store/avatarSetup';
import type { CelebratedStore } from '@/store/celebrated';
import type { QueueStore } from '@/store/queue';
import type { QueueSender } from '@/store/queueSender';
import type { SessionStore } from '@/store/session';
import type { SettingsStore } from '@/store/settings';

import type { Clock } from './clock';
import type { Network } from './network';
import type { createQueryPersistOptions } from './queryPersistence';
import type { Reporter } from './reporter';

/**
 * Tudo o que vem de fora entra por aqui (ARCHITECTURE.md, seção 3, "D"). O src/app monta os
 * serviços reais; o teste passa os seus. Fica em src/lib porque as features não importam src/app.
 */
export type Services = {
  http: HttpClient;
  auth: Auth;
  session: SessionStore;
  queue: QueueStore;
  sender: QueueSender;
  celebrated: CelebratedStore;
  avatarSetup: AvatarSetupStore;
  settings: SettingsStore;
  /** Primeiro login de um aluno no aparelho abre o Criar avatar (S05). */
  avatarOnFirstLogin: boolean;
  network: Network;
  clock: Clock;
  reporter: Reporter;
  hints: HintSource;
  queryClient: QueryClient;
  queryPersist: ReturnType<typeof createQueryPersistOptions>;
};

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ value, children }: { value: Services; children: ReactNode }) {
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices fora do ServicesProvider');
  return services;
}
