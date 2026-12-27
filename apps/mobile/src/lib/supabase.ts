import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Publishable key (sb_publishable_…). The legacy anon key still works as a fallback.
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Null until the Supabase project keys are set in .env. The app then runs in local-only mode. */
export const supabase: SupabaseClient | null = url && anonKey
  ? createClient(url, anonKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === 'web' /* social sign-in returns to the site with tokens in the URL */ },
    })
  : null;

export const backendConfigured = !!supabase;
