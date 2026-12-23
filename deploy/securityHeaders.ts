/**
 * Single source of truth for the site's HTTP security headers.
 * Used by `vite preview` (local check of the production build) and by the Nginx config
 * generator, so every host serves identical headers. Plain TypeScript, no dependencies.
 */

export interface SecurityHeaderOptions {
  /** VITE_API_BASE_URL: its origin is allowed for fetch (connect-src) and images (img-src). */
  apiBaseUrl?: string;
  /** Other URLs the site sends requests to (quote and chat APIs): added to connect-src only. */
  connectUrls?: (string | undefined)[];
  /** Extra image hosts, e.g. a CMS CDN, as full origins ("https://cdn.example.com"). */
  imageOrigins?: string[];
  /**
   * Served over HTTPS (production). Adds HSTS and upgrade-insecure-requests; turn off only for
   * local `vite preview` over http://localhost.
   */
  https?: boolean;
}

const TWO_YEARS_SECONDS = 63_072_000;

/** Origin ("https://api.example.com") of a URL, or undefined for empty or invalid input. */
export function originOf(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

/**
 * Strict CSP: only our own scripts (no inline, no eval), styles from our stylesheets, plus
 * inline style *attributes* (React sets a few, e.g. image aspect ratios; they can't run script).
 */
export function buildContentSecurityPolicy(options: SecurityHeaderOptions = {}): string {
  const { imageOrigins = [], connectUrls = [], https = true } = options;
  const apiOrigin = originOf(options.apiBaseUrl);
  const extra = (origin: string | undefined) => (origin ? [origin] : []);

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    'style-src': ["'self'"],
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': ["'self'", 'data:', ...extra(apiOrigin), ...imageOrigins],
    'font-src': ["'self'"],
    'connect-src': [
      "'self'",
      ...extra(apiOrigin),
      ...connectUrls.flatMap((url) => extra(originOf(url))),
    ],
    'manifest-src': ["'self'"],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
    ...(https ? { 'upgrade-insecure-requests': [] } : {}),
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...new Set(values)].join(' '))
    .join('; ');
}

/** Every security header the site sends, as name → value. */
export function buildSecurityHeaders(options: SecurityHeaderOptions = {}): Record<string, string> {
  const { https = true } = options;
  return {
    'Content-Security-Policy': buildContentSecurityPolicy(options),
    'X-Content-Type-Options': 'nosniff',
    // Legacy browsers; modern ones use CSP frame-ancestors above.
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    // No "preload" yet: it is hard to undo; add once production hosting is final.
    ...(https
      ? { 'Strict-Transport-Security': `max-age=${String(TWO_YEARS_SECONDS)}; includeSubDomains` }
      : {}),
  };
}
