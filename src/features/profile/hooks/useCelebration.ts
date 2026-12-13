import { useStore } from 'zustand';

import { useServices } from '@/lib/services';

/** A conquista que está animando agora (a primeira da fila) e como fechá-la. */
export function useCelebration() {
  const { celebrated } = useServices();
  const current = useStore(celebrated, (s) => s.showing[0]);
  const dismiss = useStore(celebrated, (s) => s.dismiss);
  return { current, dismiss };
}
