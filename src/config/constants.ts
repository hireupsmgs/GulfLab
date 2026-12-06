/** Languages the content layer can serve. Add a locale here and in src/content/ to support it. */
export const SUPPORTED_LOCALES = ['en', 'ar'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Text direction per locale, applied to <html dir> by the locale provider. */
export const LOCALE_DIRECTION: Readonly<Record<Locale, 'ltr' | 'rtl'>> = {
  en: 'ltr',
  ar: 'rtl',
};

/** Bounds for VITE_API_TIMEOUT_MS. */
export const API_TIMEOUT_MS = {
  DEFAULT: 8_000,
  MIN: 1_000,
  MAX: 30_000,
} as const;

/** Hostnames allowed to use plain http:// (local development only). */
export const LOCAL_DEV_HOSTNAMES: readonly string[] = ['localhost', '127.0.0.1', '[::1]'];

/** id of the page's <main> element; the skip link targets it. */
export const MAIN_CONTENT_ID = 'main';

/** id at the very top of the page (on the skip link); the footer's Go to top link targets it. */
export const PAGE_TOP_ID = 'top';
