import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import type { KeyValueStorage } from '@/lib/storage';

export const AVATAR_SETUP_STORAGE_KEY = 'estudaquest.avatarSetup';

export type AvatarSetupState = {
  /** Alunos que já passaram pelo Criar avatar neste aparelho (persistido). */
  doneUserIds: string[];
  /** Já leu o disco: antes disso, ninguém é mandado ao Criar avatar. */
  hydrated: boolean;
  markDone: (userId: string) => void;
};

/** S05: o primeiro login de cada aluno no aparelho abre o Criar avatar; os seguintes, não. */
export function createAvatarSetupStore(storage: KeyValueStorage) {
  const store = createStore<AvatarSetupState>()(
    persist(
      (set) => ({
        doneUserIds: [],
        hydrated: false,
        markDone: (userId) =>
          set((s) =>
            s.doneUserIds.includes(userId) ? s : { doneUserIds: [...s.doneUserIds, userId] },
          ),
      }),
      {
        name: AVATAR_SETUP_STORAGE_KEY,
        storage: createJSONStorage(() => storage),
        partialize: (s) => ({ doneUserIds: s.doneUserIds }),
      },
    ),
  );
  const setHydrated = () => store.setState({ hydrated: true });
  if (store.persist.hasHydrated()) setHydrated();
  else store.persist.onFinishHydration(setHydrated);
  return store;
}

export type AvatarSetupStore = ReturnType<typeof createAvatarSetupStore>;
