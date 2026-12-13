import { createAuth } from '@/api/auth';
import { API_URL } from '@/api/config';
import { createHintSource, createMockLines, type LinesOpener } from '@/api/hintStream';
import { createHttpClient, type FetchFn } from '@/api/httpClient';
import { ME_KEY } from '@/api/me';
import { MISSIONS_KEY } from '@/features/missions/hooks/useMissions';
import { RANKING_KEY } from '@/features/ranking/hooks/useRanking';
import { systemClock, systemTimer, type Clock, type SetTimer } from '@/lib/clock';
import type { Network } from '@/lib/network';
import { createQueryClient, createQueryPersistOptions } from '@/lib/queryPersistence';
import type { Reporter } from '@/lib/reporter';
import type { SecureStorage } from '@/lib/secureStorage';
import type { Services } from '@/lib/services';
import type { KeyValueStorage } from '@/lib/storage';
import { createAvatarSetupStore } from '@/store/avatarSetup';
import { createCelebratedStore } from '@/store/celebrated';
import { createQueueStore } from '@/store/queue';
import { createQueueSender } from '@/store/queueSender';
import { createSessionStore } from '@/store/session';
import { createSettingsStore } from '@/store/settings';

export type { Services };

export type ServiceDeps = {
  fetch: FetchFn;
  secure: SecureStorage;
  storage: KeyValueStorage;
  network: Network;
  reporter: Reporter;
  /** Linhas NDJSON da dica; sem valor, o plano B do DATA-API (hintLines do mock, sem MSW). */
  hintLines?: LinesOpener;
  clock?: Clock;
  setTimer?: SetTimer;
  baseUrl?: string;
  queryRetry?: number;
  persistThrottleMs?: number;
  /** Sem valor, o primeiro login abre o Criar avatar; os testes de outras telas desligam. */
  avatarOnFirstLogin?: boolean;
};

/** Raiz de composição: monta os serviços reais ou os de teste, a partir das portas. */
export function createServices(deps: ServiceDeps): Services {
  const clock = deps.clock ?? systemClock;
  const session = createSessionStore();
  const getAccessToken = () => session.getState().accessToken;
  const auth = createAuth({
    secure: deps.secure,
    session,
    onSessionExpired: () => undefined, // a navegação segue o status da sessão
  });
  const http = createHttpClient({
    baseUrl: deps.baseUrl ?? API_URL,
    fetch: deps.fetch,
    reporter: deps.reporter,
    getAccessToken,
    refreshSession: auth.refreshSession,
  });
  auth.attach(http);
  const queryClient = createQueryClient({ retry: deps.queryRetry });
  const queryPersist = createQueryPersistOptions(queryClient, deps.storage, deps.persistThrottleMs);
  const queue = createQueueStore(deps.storage);
  const celebrated = createCelebratedStore(deps.storage);
  const sender = createQueueSender({
    queue,
    http,
    clock,
    reporter: deps.reporter,
    setTimer: deps.setTimer ?? systemTimer,
    // Conquista que o servidor mandou: marca antes de animar, para a repetida não animar de novo.
    onAnswer: (response) =>
      celebrated.getState().receive(response.newAchievements.map((a) => a.code)),
    // Fila vazia: me, ranking e missões de uma vez, não a cada resposta (DATA-API, passo 6).
    // O /me novo traz o nível, e o aviso de subir de nível (S13) aparece também no bloco.
    // MISSIONS_KEY é só o prefixo ['missions'], de propósito: invalida as missões de qualquer dia
    // em cache (a chave leva o dia), não só as de hoje.
    onDrained: () => {
      for (const queryKey of [ME_KEY, RANKING_KEY, MISSIONS_KEY]) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
  const hints = createHintSource({
    open: deps.hintLines ?? createMockLines({ getAccessToken }),
    reporter: deps.reporter,
  });
  return {
    http,
    auth,
    session,
    queue,
    sender,
    celebrated,
    avatarSetup: createAvatarSetupStore(deps.storage),
    settings: createSettingsStore(deps.storage),
    avatarOnFirstLogin: deps.avatarOnFirstLogin ?? true,
    network: deps.network,
    clock,
    reporter: deps.reporter,
    hints,
    queryClient,
    queryPersist,
  };
}
