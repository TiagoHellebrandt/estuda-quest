import { createMemoryStorage } from '@/lib/storage';

import { createSettingsStore, SETTINGS_STORAGE_KEY } from './settings';

describe('preferências do aparelho', () => {
  it('o que foi salvo antes do "Reduzir movimento" ganha o padrão dele, sem perder a escolha', async () => {
    const storage = createMemoryStorage();
    await storage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ state: { values: { streakReminder: true, sounds: false } }, version: 0 }),
    );
    const store = createSettingsStore(storage);
    await store.persist.rehydrate();
    expect(store.getState().values).toEqual({
      streakReminder: true,
      reduceMotion: false,
      sounds: false,
    });
  });
});
