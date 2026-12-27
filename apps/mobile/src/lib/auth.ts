import { Platform } from 'react-native';
import { authErrorKey, normalizeSaudiMobile, type AuthErrorKey } from '@autolog/core';
import { supabase } from './supabase';

/**
 * Account actions. Everything uses 6-digit email codes rather than links, so the same
 * flow works in the browser and in the iOS/Android apps without deep-link setup.
 * Supabase email templates must show {{ .Token }} (see README → Connect Supabase).
 */
export type AuthResult = { ok: true } | { ok: false; error: AuthErrorKey };
const db = () => { if (!supabase) throw new Error('backend not configured'); return supabase; };
const wrap = async (fn: () => Promise<{ error: { message: string } | null }>): Promise<AuthResult> => {
  try { const { error } = await fn(); return error ? { ok: false, error: authErrorKey(error.message) } : { ok: true }; }
  catch (e: any) { return { ok: false, error: authErrorKey(e?.message) }; }
};
const clean = (email: string) => email.trim().toLowerCase();

export const signInWithPassword = (email: string, password: string) => wrap(() => db().auth.signInWithPassword({ email: clean(email), password }));

/** Creates the account; Supabase emails a 6-digit code to confirm it (verifySignup). */
export const signUp = (p: { email: string; password: string; name: string; mobile: string }) =>
  wrap(() => db().auth.signUp({ email: clean(p.email), password: p.password, options: { data: { name: p.name.trim(), mobile: normalizeSaudiMobile(p.mobile) } } }));
export const verifySignup = (email: string, code: string) => wrap(() => db().auth.verifyOtp({ email: clean(email), token: code.trim(), type: 'signup' }));
export const resendSignup = (email: string) => wrap(() => db().auth.resend({ type: 'signup', email: clean(email) }));

/** Passwordless sign-in for existing accounts. */
export const sendSignInCode = (email: string) => wrap(() => db().auth.signInWithOtp({ email: clean(email), options: { shouldCreateUser: false } }));
export const verifySignInCode = (email: string, code: string) => wrap(() => db().auth.verifyOtp({ email: clean(email), token: code.trim(), type: 'email' }));

/** Password reset: code by email, then set a new password in the recovered session. */
export const sendResetCode = (email: string) => wrap(() => db().auth.resetPasswordForEmail(clean(email)));
export async function resetWithCode(email: string, code: string, password: string): Promise<AuthResult> {
  const v = await wrap(() => db().auth.verifyOtp({ email: clean(email), token: code.trim(), type: 'recovery' }));
  if (!v.ok) return v;
  return wrap(() => db().auth.updateUser({ password }));
}

/** Social sign-in providers switched on in .env (EXPO_PUBLIC_AUTH_PROVIDERS=google,apple). Web only for now. */
export const oauthProviders = (): ('google' | 'apple')[] =>
  Platform.OS !== 'web' || !supabase ? [] : (process.env.EXPO_PUBLIC_AUTH_PROVIDERS ?? '').split(',').map((x: string) => x.trim()).filter((x: string): x is 'google' | 'apple' => x === 'google' || x === 'apple');
export const signInWithProvider = (provider: 'google' | 'apple') =>
  wrap(() => db().auth.signInWithOAuth({ provider, options: { redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined } }));
