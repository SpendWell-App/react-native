import { create } from 'zustand';

import { auth } from '../services';
import { setAuthToken } from '../services/http/client';
import { clearToken, readToken, writeToken } from '../services/tokenStorage';
import type { AuthSession, Credentials, RegisterData, User } from '../types';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  user: User | null;
  hydrate: () => Promise<void>;
  login: (credentials: Credentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => {
  async function start(session: AuthSession) {
    await writeToken(session.token);
    setAuthToken(session.token);
    set({ status: 'authenticated', user: session.user });
  }

  async function end() {
    await clearToken();
    setAuthToken(null);
    set({ status: 'unauthenticated', user: null });
  }

  return {
    status: 'loading',
    user: null,

    async hydrate() {
      const token = await readToken();
      if (!token) {
        set({ status: 'unauthenticated', user: null });
        return;
      }
      setAuthToken(token);
      try {
        // The stored token may have been revoked or expired server-side.
        const user = await auth.me();
        set({ status: 'authenticated', user });
      } catch {
        await end();
      }
    },

    async login(credentials) {
      await start(await auth.login(credentials));
    },

    async register(data) {
      await start(await auth.register(data));
    },

    async logout() {
      try {
        await auth.logout();
      } catch {
        // The local session is discarded either way; a dead token or an
        // offline device shouldn't trap the user in the app.
      }
      await end();
    },
  };
});
