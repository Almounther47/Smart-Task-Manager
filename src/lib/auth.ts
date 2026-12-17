/**
 * Authentication.
 *
 * Mock mode (default): a demo session stored in localStorage so the whole
 * app is reviewable without configuring Supabase Auth.
 * Real mode: when Supabase credentials exist, signIn/signUp call Supabase
 * directly — only the `signInWithGoogle` body changes once the Google
 * provider is enabled in the Supabase dashboard.
 */
import { mockDb } from './mockAuth';
import { supabase, isSupabaseConfigured } from './supabase';

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  provider: 'email' | 'google' | 'demo';
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

/** "Verified MEC" badge applies to campus emails only. */
export const isMecEmail = (email: string) => email.toLowerCase().endsWith('@mec.edu.om');

export async function getSessionUser(): Promise<AppUser | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    return {
      id: data.user.id,
      email: data.user.email ?? '',
      fullName:
        (data.user.user_metadata?.full_name as string | undefined) ??
        data.user.email?.split('@')[0] ??
        '',
      avatarUrl: (data.user.user_metadata?.avatar_url as string | undefined) ?? null,
      provider: 'email',
    };
  }
  return mockDb.getUser();
}

export async function signIn({ email, password }: { email: string; password: string }): Promise<AppUser> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return {
      id: data.user.id,
      email: data.user.email ?? email,
      fullName: (data.user.user_metadata?.full_name as string | undefined) ?? email.split('@')[0],
      avatarUrl: null,
      provider: 'email',
    };
  }
  return mockDb.signIn(email);
}

export async function signUp({ email, password, fullName }: SignUpInput): Promise<AppUser> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Sign-up succeeded but no user was returned.');
    return {
      id: data.user.id,
      email,
      fullName,
      avatarUrl: null,
      provider: 'email',
    };
  }
  return mockDb.signUp(email, fullName);
}

/**
 * Google OAuth. Mocked for now: grants a demo session so the flow is
 * reviewable end-to-end. When the Google provider is enabled in Supabase,
 * replace the mock branch with:
 *   await supabase.auth.signInWithOAuth({ provider: 'google' })
 */
export async function signInWithGoogle(): Promise<AppUser | null> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    // OAuth redirects away; the session is picked up on return.
    return null;
  }
  return mockDb.signIn('you@mec.edu.om', 'google');
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  mockDb.signOut();
}
