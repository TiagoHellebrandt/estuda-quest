import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import type { KeyValueStorage } from '@/lib/storage';

export const SETTINGS_STORAGE_KEY = 'estudaquest.settings';

export type Preferences = { streakReminder: boolean; dailyMissions: boolean; sounds: boolean };

export type SettingsState = {
  /** Preferências do aparelho (persistidas). Só guardam a escolha: não há push nem som ainda. */
  values: Preferences;
  change: (key: keyof Preferences, value: boolean) => void;
};

export const createSettingsStore = (storage: KeyValueStorage) =>
  createStore<SettingsState>()(
    persist(
      (set) => ({
        values: { streakReminder: true, dailyMissions: true, sounds: true },
        change: (key, value) => set((s) => ({ values: { ...s.values, [key]: value } })),
      }),
      { name: SETTINGS_STORAGE_KEY, storage: createJSONStorage(() => storage) },
    ),
  );

export type SettingsStore = ReturnType<typeof createSettingsStore>;
