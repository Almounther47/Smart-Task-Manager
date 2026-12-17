/**
 * Global auth state. Loads the session once and exposes a stable
 * user + loading flag; sign-in/up/out flows call lib/auth and then
 * refresh this store.
 */
import { useCallback } from 'react';
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import {
  getSessionUser,
  signIn as apiSignIn,
  signUp as apiSignUp,
  signInWithGoogle as apiGoogle,
  signOut as apiSignOut,
  type AppUser,
  type SignUpInput,
} from '../lib/auth';

interface AuthState {
  user: AppUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  refresh: async () => {
    try {
      const user = await getSessionUser();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
}));

if (supabase) {
  supabase.auth.onAuthStateChange(() => {
    void useAuthStore.getState().refresh();
  });
}

export function useAuth() {
  const { user, loading, refresh } = useAuthStore();

  const signIn = useCallback(
    async (email: string, password: string) => {
      const u = await apiSignIn({ email, password });
      await refresh();
      return u;
    },
    [refresh],
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const u = await apiSignUp(input);
      await refresh();
      return u;
    },
    [refresh],
  );

  const signInWithGoogle = useCallback(async () => {
    const u = await apiGoogle();
    if (u) await refresh();
    return u;
  }, [refresh]);

  const signOut = useCallback(async () => {
    await apiSignOut();
    await refresh();
  }, [refresh]);

  return { user, loading, signIn, signUp, signInWithGoogle, signOut };
}
