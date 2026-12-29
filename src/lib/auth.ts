import { supabase } from './supabase';

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  provider: 'email' | 'google';
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

export const isMecEmail = (email: string) => email.toLowerCase().endsWith('@mec.edu.om');

export async function getSessionUser(): Promise<AppUser | null> {
  if (!supabase) return null;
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

export async function signIn({ email, password }: { email: string; password: string }): Promise<AppUser> {
  if (!supabase) throw new Error('Supabase is not configured');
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

export async function signUp({ email, password, fullName }: SignUpInput): Promise<AppUser> {
  if (!supabase) throw new Error('Supabase is not configured');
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

export async function signInWithGoogle(): Promise<AppUser | null> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw error;
  return null;
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}
