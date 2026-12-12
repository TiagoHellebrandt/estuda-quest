/** Porta do estado da rede. O app usa o NetInfo; o teste liga e desliga à mão. */
export type Network = {
  isOnline: () => boolean;
  subscribe: (listener: (online: boolean) => void) => () => void;
};

export type ManualNetwork = Network & { set: (online: boolean) => void };

export function createManualNetwork(initial = true): ManualNetwork {
  let online = initial;
  const listeners = new Set<(online: boolean) => void>();
  return {
    isOnline: () => online,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set: (value) => {
      if (value === online) return;
      online = value;
      listeners.forEach((listener) => listener(value));
    },
  };
}
