/** Sign-in and sign-up checks shared by the app and (later) the web portals. */

const toLatinDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Saudi mobile in E.164 (+9665XXXXXXXX), from 05…, 5…, 9665…, +966 5… or 00966…, with Arabic digits allowed. Null if not a Saudi mobile. */
export function normalizeSaudiMobile(input: string): string | null {
  let d = toLatinDigits(input).replace(/[\s\-().]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('966')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? `+966${d}` : null;
}

export type PasswordIssue = 'length' | 'letter' | 'number';
/** At least 8 characters with a letter and a digit (Supabase default minimum is 6; we ask for more). */
export function passwordIssues(pw: string): PasswordIssue[] {
  const out: PasswordIssue[] = [];
  if (pw.length < 8) out.push('length');
  if (!/[A-Za-z\u0600-\u06FF]/.test(pw)) out.push('letter');
  if (!/\d/.test(toLatinDigits(pw))) out.push('number');
  return out;
}

export type AuthErrorKey = 'badCredentials' | 'notConfirmed' | 'exists' | 'rateLimited' | 'offline' | 'weakPassword' | 'badCode' | 'generic';
/** Map Supabase Auth error text to a message key, so users never see raw server English. */
export function authErrorKey(message: string | undefined | null): AuthErrorKey {
  const m = (message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'badCredentials';
  if (m.includes('email not confirmed')) return 'notConfirmed';
  if (m.includes('already registered') || m.includes('already been registered') || m.includes('user already exists')) return 'exists';
  if (m.includes('rate limit') || m.includes('for security purposes') || m.includes('too many')) return 'rateLimited';
  if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed')) return 'offline';
  if (m.includes('password') && (m.includes('weak') || m.includes('at least') || m.includes('should be'))) return 'weakPassword';
  if (m.includes('token has expired') || m.includes('otp') || m.includes('invalid token')) return 'badCode';
  return 'generic';
}
