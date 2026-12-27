import { describe, expect, it } from 'vitest';
import { API_TIMEOUT_MS, DEFAULT_LOCALE } from './constants';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('applies defaults when variables are empty or missing', () => {
    const env = parseEnv({ VITE_API_BASE_URL: '', VITE_API_TIMEOUT_MS: '' });

    expect(env).toEqual({
      apiBaseUrl: undefined,
      quoteApiUrl: undefined,
      contactApiUrl: undefined,
      chatApiUrl: undefined,
      apiTimeoutMs: API_TIMEOUT_MS.DEFAULT,
      defaultLocale: DEFAULT_LOCALE,
      siteUrl: undefined,
    });
  });

  it('accepts valid values and strips trailing slashes from URLs', () => {
    const env = parseEnv({
      VITE_API_BASE_URL: 'https://api.example.com/v1/',
      VITE_API_TIMEOUT_MS: '5000',
      VITE_DEFAULT_LOCALE: 'ar',
      VITE_SITE_URL: 'https://example.com',
    });

    expect(env.apiBaseUrl).toBe('https://api.example.com/v1');
    expect(env.apiTimeoutMs).toBe(5000);
    expect(env.defaultLocale).toBe('ar');
    expect(env.siteUrl).toBe('https://example.com');
  });

  it('allows http:// only for localhost', () => {
    expect(parseEnv({ VITE_API_BASE_URL: 'http://localhost:4000' }).apiBaseUrl).toBe(
      'http://localhost:4000',
    );
    expect(() => parseEnv({ VITE_API_BASE_URL: 'http://api.example.com' })).toThrow(
      /VITE_API_BASE_URL must be an https:\/\/ URL/,
    );
  });

  it('rejects an out-of-range or non-numeric timeout', () => {
    expect(() => parseEnv({ VITE_API_TIMEOUT_MS: '10' })).toThrow(/VITE_API_TIMEOUT_MS/);
    expect(() => parseEnv({ VITE_API_TIMEOUT_MS: 'abc' })).toThrow(/VITE_API_TIMEOUT_MS/);
  });

  it('rejects an unsupported locale', () => {
    expect(() => parseEnv({ VITE_DEFAULT_LOCALE: 'fr' })).toThrow(/VITE_DEFAULT_LOCALE/);
  });

  it('never includes the supplied value in the error message', () => {
    const secretLooking = 'http://user:hunter2@internal.example.com';
    let message = '';
    try {
      parseEnv({ VITE_API_BASE_URL: secretLooking });
    } catch (error) {
      message = error instanceof Error ? error.message : '';
    }

    expect(message).toMatch(/VITE_API_BASE_URL/);
    expect(message).not.toContain('hunter2');
  });
});
