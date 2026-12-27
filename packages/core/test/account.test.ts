import { describe, expect, it } from 'vitest';
import { authErrorKey, isEmail, normalizeSaudiMobile, passwordIssues } from '../src';

describe('normalizeSaudiMobile', () => {
  it.each([['0551234567'], ['551234567'], ['+966 55 123 4567'], ['00966551234567'], ['966-55-123-4567'], ['٠٥٥١٢٣٤٥٦٧']])('accepts %s', (x) => expect(normalizeSaudiMobile(x)).toBe('+966551234567'));
  it.each([['0112345678'], ['05512345'], ['+971501234567'], ['abc'], ['']])('rejects %s', (x) => expect(normalizeSaudiMobile(x)).toBeNull());
});

describe('passwordIssues', () => {
  it('requires 8+ chars, a letter and a digit', () => {
    expect(passwordIssues('abc')).toEqual(['length', 'number']);
    expect(passwordIssues('12345678')).toEqual(['letter']);
    expect(passwordIssues('car2026ok')).toEqual([]);
    expect(passwordIssues('سيارة٢٠٢٦ok')).toEqual([]);
  });
});

describe('isEmail', () => {
  it('accepts normal addresses and rejects junk', () => {
    expect(isEmail(' name@example.sa ')).toBe(true);
    expect(isEmail('name@example')).toBe(false);
    expect(isEmail('a b@c.com')).toBe(false);
  });
});

describe('authErrorKey', () => {
  it.each([
    ['Invalid login credentials', 'badCredentials'], ['Email not confirmed', 'notConfirmed'], ['User already registered', 'exists'],
    ['For security purposes, you can only request this after 42 seconds.', 'rateLimited'], ['Failed to fetch', 'offline'],
    ['Password should be at least 6 characters.', 'weakPassword'], ['Token has expired or is invalid', 'badCode'], ['Something odd', 'generic'], [undefined, 'generic'],
  ])('%s → %s', (m, k) => expect(authErrorKey(m as string)).toBe(k));
});
