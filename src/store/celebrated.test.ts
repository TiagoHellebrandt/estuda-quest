import { createMemoryStorage } from '@/lib/storage';

import { CELEBRATED_STORAGE_KEY, createCelebratedStore } from './celebrated';

describe('conquistas já celebradas', () => {
  it('marca como celebrada antes de animar', async () => {
    const store = createCelebratedStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().receive(['QUESTIONS_100']);
    expect(store.getState().celebrated).toEqual(['QUESTIONS_100']);
    expect(store.getState().showing).toEqual(['QUESTIONS_100']);
  });

  it('a resposta repetida não anima de novo, nem depois de fechar a animação', async () => {
    const store = createCelebratedStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().receive(['QUESTIONS_100']);
    store.getState().receive(['QUESTIONS_100']);
    expect(store.getState().showing).toEqual(['QUESTIONS_100']);
    store.getState().dismiss();
    store.getState().receive(['QUESTIONS_100']);
    expect(store.getState().showing).toEqual([]);
  });

  it('duas conquistas juntas animam uma depois da outra', async () => {
    const store = createCelebratedStore(createMemoryStorage());
    await store.persist.rehydrate();
    store.getState().receive(['FIRST_PERFECT_BLOCK', 'STREAK_7']);
    expect(store.getState().showing).toEqual(['FIRST_PERFECT_BLOCK', 'STREAK_7']);
    store.getState().dismiss();
    expect(store.getState().showing).toEqual(['STREAK_7']);
  });

  it('reabrir o app guarda as celebradas e não a animação em curso', async () => {
    const storage = createMemoryStorage();
    const first = createCelebratedStore(storage);
    await first.persist.rehydrate();
    first.getState().receive(['STREAK_7']);
    expect(await storage.getItem(CELEBRATED_STORAGE_KEY)).toContain('STREAK_7');

    const reopened = createCelebratedStore(storage);
    await reopened.persist.rehydrate();
    expect(reopened.getState().celebrated).toEqual(['STREAK_7']);
    expect(reopened.getState().showing).toEqual([]);
    reopened.getState().receive(['STREAK_7']);
    expect(reopened.getState().showing).toEqual([]);
  });
});
