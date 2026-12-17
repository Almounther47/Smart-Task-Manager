/**
 * Supabase client.
 *
 * The project is pre-provisioned with Supabase credentials in the hosted
 * environment (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). They are optional:
 * when missing, the app runs against the in-browser mock adapter (src/lib/mockDb.ts),
 * which keeps Phases 1-2 fully functional before real keys are provided.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True when real Supabase credentials are configured. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;
