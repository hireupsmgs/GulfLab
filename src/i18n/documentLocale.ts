import { LOCALE_DIRECTION, type Locale } from '@/config/constants';

/** Sets <html lang dir>, which switches the font and the whole layout's direction. */
export function applyDocumentLocale(locale: Locale): void {
  document.documentElement.lang = locale;
  document.documentElement.dir = LOCALE_DIRECTION[locale];
}
