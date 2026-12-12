import { createStore } from 'zustand/vanilla';

import type { User } from '@/domain/schemas';

// Sessão só em memória: o access token nunca vai para disco. O refresh fica no SecureStore.
export type SessionStatus = 'unknown' | 'signedIn' | 'signedOut';

export type SessionState = {
  status: SessionStatus;
  accessToken: string | null;
  user: User | null;
  signIn: (accessToken: string, user: User | null) => void;
  setAccessToken: (accessToken: string) => void;
  signOut: () => void;
};

export const createSessionStore = () =>
  createStore<SessionState>()((set) => ({
    status: 'unknown',
    accessToken: null,
    user: null,
    signIn: (accessToken, user) => set({ status: 'signedIn', accessToken, user }),
    setAccessToken: (accessToken) => set({ status: 'signedIn', accessToken }),
    signOut: () => set({ status: 'signedOut', accessToken: null, user: null }),
  }));

export type SessionStore = ReturnType<typeof createSessionStore>;
