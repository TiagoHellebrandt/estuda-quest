import { createStore } from 'zustand/vanilla';

import type { User } from '@/domain/schemas';

// Sessão só em memória: o access token nunca vai para disco. O refresh fica no SecureStore.
export type SessionStatus = 'unknown' | 'signedIn' | 'signedOut';

export type SessionState = {
  status: SessionStatus;
  accessToken: string | null;
  user: User | null;
  signOutReason: 'expired' | null; // 'expired' = a renovação falhou; o login mostra o aviso
  signIn: (accessToken: string, user: User | null) => void;
  setAccessToken: (accessToken: string) => void;
  /** Abriu sem rede com refresh salvo: entra sem access token; a renovação vem quando a rede voltar. */
  resumeOffline: () => void;
  signOut: (reason?: 'expired') => void;
};

export const createSessionStore = () =>
  createStore<SessionState>()((set) => ({
    status: 'unknown',
    accessToken: null,
    user: null,
    signOutReason: null,
    signIn: (accessToken, user) =>
      set({ status: 'signedIn', accessToken, user, signOutReason: null }),
    setAccessToken: (accessToken) => set({ status: 'signedIn', accessToken }),
    resumeOffline: () => set({ status: 'signedIn', accessToken: null, signOutReason: null }),
    signOut: (reason) =>
      set({ status: 'signedOut', accessToken: null, user: null, signOutReason: reason ?? null }),
  }));

export type SessionStore = ReturnType<typeof createSessionStore>;
