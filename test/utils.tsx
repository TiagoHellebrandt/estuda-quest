import { fireEvent, render, screen } from '@testing-library/react-native';
import { http } from 'msw';
import type { ReactElement, ReactNode } from 'react';

import { API_URL } from '../mock/msw';
import { server } from '../mock/server';
import { Providers } from '../src/app/Providers';
import { createServices, type Services } from '../src/app/services';
import { texts } from '../src/content/pt-BR';
import type { Clock } from '../src/lib/clock';
import { createManualNetwork, type ManualNetwork } from '../src/lib/network';
import { createMemorySecureStorage, type SecureStorage } from '../src/lib/secureStorage';
import { createMemoryStorage, type KeyValueStorage } from '../src/lib/storage';

// Utilitários de teste de tela: serviços com portas em memória e o mock do MSW como servidor.

/**
 * Espera da abertura do baú (ChestReveal) até a questão aparecer, igual em todo teste de tela: baú
 * (300 ms) e pergaminho (600 ms), com folga para o personagem andar até o baú.
 */
export const CHEST_REVEAL_WAIT = { timeout: 4000 } as const;

/**
 * Do baú à primeira questão (F13-T04b): abre o baú, pega o pergaminho 1 e pula a animação dele.
 * Com "reduzir movimento" não há animação para pular.
 */
export async function takeFirstScroll({ skip = true }: { skip?: boolean } = {}) {
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Abrir o baú' }, CHEST_REVEAL_WAIT),
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Pegar o pergaminho 1' }));
  if (skip) await fireEvent.press(screen.getByRole('button', { name: 'Pular animação' }));
}

export type TestServices = Services & { network: ManualNetwork };

export function createTestServices(
  options: {
    secure?: SecureStorage;
    storage?: KeyValueStorage;
    clock?: Clock;
    /** Só o teste do Criar avatar liga; os outros entram direto no mapa. */
    avatarOnFirstLogin?: boolean;
  } = {},
): TestServices {
  const network = createManualNetwork(true);
  const services = createServices({
    fetch: (url, init) => fetch(url, init),
    secure: options.secure ?? createMemorySecureStorage(),
    storage: options.storage ?? createMemoryStorage(),
    network,
    clock: options.clock,
    reporter: { report: jest.fn() },
    setTimer: () => () => undefined,
    queryRetry: 0,
    persistThrottleMs: 0,
    // Desligado por padrão: o fluxo do Criar avatar tem teste próprio; os outros testes do app
    // vão do login direto ao mapa.
    avatarOnFirstLogin: options.avatarOnFirstLogin ?? false,
  });
  return { ...services, network };
}

export function TestProviders({ services, children }: { services: Services; children: ReactNode }) {
  return <Providers services={services}>{children}</Providers>;
}

export function renderWithServices(ui: ReactElement, services: Services = createTestServices()) {
  return render(<TestProviders services={services}>{ui}</TestProviders>);
}

/**
 * Segura as leituras (GET) da API: a tela fica em "carregando" até chamar a função devolvida.
 * Sem caminho, segura todas; com um (ex.: '/me'), só ele, e as outras leituras seguem.
 * Ao soltar, o handler não responde e a requisição segue para o mock de sempre.
 */
export function holdApiReads(path = '/*'): () => void {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  server.use(
    http.get(`${API_URL}${path}`, async () => {
      await gate;
      return undefined;
    }),
  );
  return () => release();
}

type JsonNode = { type: string; children: (JsonNode | string)[] | null };

/** Há um ActivityIndicator em algum lugar da tela (busca pelo tipo do nó, não pelo texto). */
export function hasSpinner(): boolean {
  const visit = (node: JsonNode | string): boolean =>
    typeof node !== 'string' &&
    (node.type === 'ActivityIndicator' || (node.children ?? []).some(visit));
  const tree = screen.toJSON() as JsonNode | JsonNode[] | null;
  if (tree === null) return false;
  return (Array.isArray(tree) ? tree : [tree]).some(visit);
}

/** Carregando mostra o skeleton da tela (com o rótulo "Carregando", ocupado), nunca um spinner. */
export function expectSkeletonNotSpinner(testID: string) {
  // o skeleton fica fora da árvore de acessibilidade: a busca inclui os ocultos
  expect(screen.getAllByTestId(testID, { includeHiddenElements: true }).length).toBeGreaterThan(0);
  expect(screen.getByLabelText(texts.loading)).toBeBusy();
  expect(hasSpinner()).toBe(false);
}
