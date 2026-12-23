import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy, buildSecurityHeaders, originOf } from './securityHeaders';

/** Parses "a x y; b z" into { a: ['x','y'], b: ['z'] }. */
function parseCsp(csp: string): Record<string, string[]> {
  return Object.fromEntries(
    csp.split(';').map((part) => {
      const [name = '', ...values] = part.trim().split(/\s+/);
      return [name, values];
    }),
  );
}

describe('buildContentSecurityPolicy', () => {
  const csp = parseCsp(buildContentSecurityPolicy());

  it('allows only same-origin scripts: no inline, no eval, no data/blob', () => {
    expect(csp['script-src']).toEqual(["'self'"]);
    expect(buildContentSecurityPolicy()).not.toContain('unsafe-eval');
    const inlineAllowed = Object.entries(csp)
      .filter(([, values]) => values.includes("'unsafe-inline'"))
      .map(([name]) => name);
    expect(inlineAllowed).toEqual(['style-src-attr']);
  });

  it('permits inline style attributes only, never inline <style> or scripts', () => {
    expect(csp['style-src']).toEqual(["'self'"]);
    expect(csp['style-src-attr']).toEqual(["'unsafe-inline'"]);
  });

  it('blocks framing, plugins and base/form hijacking', () => {
    expect(csp['frame-ancestors']).toEqual(["'none'"]);
    expect(csp['object-src']).toEqual(["'none'"]);
    expect(csp['base-uri']).toEqual(["'self'"]);
    expect(csp['form-action']).toEqual(["'self'"]);
    expect(csp['default-src']).toEqual(["'self'"]);
  });

  it('lets the site send the quote form and chat questions to their own origins only', () => {
    const csp = parseCsp(
      buildContentSecurityPolicy({
        connectUrls: ['https://forms.example.com/quote', undefined, 'https://chat.example.com/ask'],
      }),
    );

    expect(csp['connect-src']).toEqual([
      "'self'",
      'https://forms.example.com',
      'https://chat.example.com',
    ]);
    expect(csp['img-src']).not.toContain('https://forms.example.com');
  });

  it('adds the API origin to connect-src and img-src (origin only, not the path)', () => {
    const withApi = parseCsp(
      buildContentSecurityPolicy({ apiBaseUrl: 'https://cms.example.com/api/v1/' }),
    );

    expect(withApi['connect-src']).toEqual(["'self'", 'https://cms.example.com']);
    expect(withApi['img-src']).toContain('https://cms.example.com');
  });

  it('upgrades insecure requests over HTTPS only', () => {
    expect(csp).toHaveProperty('upgrade-insecure-requests');
    expect(parseCsp(buildContentSecurityPolicy({ https: false }))).not.toHaveProperty(
      'upgrade-insecure-requests',
    );
  });
});

describe('buildSecurityHeaders', () => {
  it('sends the full baseline set over HTTPS', () => {
    const headers = buildSecurityHeaders();

    expect(headers).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
    expect(headers['Strict-Transport-Security']).toMatch(/^max-age=63072000; includeSubDomains$/);
    expect(headers['Permissions-Policy']).toMatch(/camera=\(\).*microphone=\(\).*geolocation=\(\)/);
  });

  it('omits HSTS for local http previews', () => {
    expect(buildSecurityHeaders({ https: false })).not.toHaveProperty('Strict-Transport-Security');
  });
});

describe('originOf', () => {
  it('returns the origin, or undefined for empty/invalid input', () => {
    expect(originOf('https://api.example.com/v1/content')).toBe('https://api.example.com');
    expect(originOf('')).toBeUndefined();
    expect(originOf(undefined)).toBeUndefined();
    expect(originOf('not a url')).toBeUndefined();
  });
});
