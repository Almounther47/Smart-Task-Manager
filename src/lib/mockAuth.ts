/**
 * Mock auth session storage — the local twin of Supabase Auth.
 * Kept separate from mockDb so swapping in real auth touches nothing else.
 */
import type { AppUser } from './auth';

const SESSION_KEY = 'stm-mock-session';

/**
 * Fixed demo identity — matches the seeded mock database user ('me-0001')
 * so tasks, XP and streak line up with the session regardless of email.
 */
const DEMO_USER_ID = 'me-0001';

export const mockDb = {
  getUser(): AppUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AppUser) : null;
    } catch {
      return null;
    }
  },

  signIn(email: string, provider: AppUser['provider'] = 'email'): AppUser {
    const name = email.split('@')[0].replace(/[._-]/g, ' ');
    const user: AppUser = {
      id: DEMO_USER_ID,
      email,
      fullName: name.charAt(0).toUpperCase() + name.slice(1),
      avatarUrl: null,
      provider,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  signUp(email: string, fullName: string): AppUser {
    const user: AppUser = {
      id: DEMO_USER_ID,
      email,
      fullName,
      avatarUrl: null,
      provider: 'email',
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  signOut(): void {
    localStorage.removeItem(SESSION_KEY);
  },
};
