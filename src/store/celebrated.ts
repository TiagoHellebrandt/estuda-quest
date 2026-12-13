import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { toCelebrate } from '@/domain/achievements';
import type { AchievementCode } from '@/domain/schemas';
import type { KeyValueStorage } from '@/lib/storage';

export const CELEBRATED_STORAGE_KEY = 'estudaquest.celebrated';

export type CelebratedStoreState = {
  /** Conquistas já animadas neste aparelho (persistido). */
  celebrated: AchievementCode[];
  /** Fila de animação: a primeira está na tela. Não vai para o disco. */
  showing: AchievementCode[];
  /** Conquistas da resposta do servidor: marca como celebradas antes de animar. */
  receive: (codes: readonly AchievementCode[]) => void;
  /** O aluno fechou a animação da primeira. */
  dismiss: () => void;
};

export const createCelebratedStore = (storage: KeyValueStorage) =>
  createStore<CelebratedStoreState>()(
    persist(
      (set) => ({
        celebrated: [],
        showing: [],
        receive: (codes) =>
          set((s) => {
            const fresh = toCelebrate(codes, s.celebrated);
            if (fresh.length === 0) return s;
            return { celebrated: [...s.celebrated, ...fresh], showing: [...s.showing, ...fresh] };
          }),
        dismiss: () => set((s) => ({ showing: s.showing.slice(1) })),
      }),
      {
        name: CELEBRATED_STORAGE_KEY,
        storage: createJSONStorage(() => storage),
        partialize: (s) => ({ celebrated: s.celebrated }),
        skipHydration: true, // o app reidrata ao abrir, antes de enviar a fila
      },
    ),
  );

export type CelebratedStore = ReturnType<typeof createCelebratedStore>;
