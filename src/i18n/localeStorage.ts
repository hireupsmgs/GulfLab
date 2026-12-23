import { SUPPORTED_LOCALES, type Locale } from '@/config/constants';

const STORAGE_KEY = 'gulf-labs-locale';

/** The language used last, or null for a first visit (or when storage is blocked). */
export function readStoredLocale(): Locale | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SUPPORTED_LOCALES.find((locale) => locale === stored) ?? null;
  } catch {
    return null;
  }
}

/** Remembers the language for the next visit. Not personal data, only "en" or "ar". */
export function storeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage blocked (private mode): the URL still carries the language.
  }
}
