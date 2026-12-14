import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import type { KeyValueStorage } from '@/lib/storage';

export const SETTINGS_STORAGE_KEY = 'estudaquest.settings';

export type Preferences = { streakReminder: boolean; reduceMotion: boolean; sounds: boolean };

export type SettingsState = {
  /** Preferências do aparelho (persistidas). Lembrete e sons só guardam a escolha: não há push nem som. */
  values: Preferences;
  change: (key: keyof Preferences, value: boolean) => void;
};

const DEFAULTS: Preferences = { streakReminder: true, reduceMotion: false, sounds: true };

export const createSettingsStore = (storage: KeyValueStorage) =>
  createStore<SettingsState>()(
    persist(
      (set) => ({
        values: DEFAULTS,
        change: (key, value) => set((s) => ({ values: { ...s.values, [key]: value } })),
      }),
      {
        name: SETTINGS_STORAGE_KEY,
        storage: createJSONStorage(() => storage),
        // o que foi salvo antes de uma preferência existir ganha o padrão dela
        merge: (saved, current) => ({
          ...current,
          values: { ...current.values, ...(saved as Partial<SettingsState> | undefined)?.values },
        }),
      },
    ),
  );

export type SettingsStore = ReturnType<typeof createSettingsStore>;
