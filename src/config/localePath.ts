import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from './constants.ts';

/*
 * The URL decides the language: English pages have no prefix ("/drilling"), every other language
 * has its code in front of the same slug ("/ar/drilling", home "/ar"). Pure functions, also used
 * by the build (sitemap) and the Nginx config generator.
 */

/** The language a site path is written in. */
export function localeFromPath(pathname: string): Locale {
  const [, first] = pathname.split('/');
  return SUPPORTED_LOCALES.find((locale) => locale === first) ?? DEFAULT_LOCALE;
}

/** The path without its language prefix: "/ar/drilling" → "/drilling", "/ar" → "/". */
export function stripLocale(pathname: string): string {
  const locale = localeFromPath(pathname);
  const prefix = `/${locale}`;
  if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) return pathname;
  return pathname.slice(prefix.length) || '/';
}

/** The same page in another language. Works on paths with or without a prefix, ?query or #hash. */
export function localizePath(path: string, locale: Locale): string {
  const [, pathname = '/', suffix = ''] = /^([^?#]*)(.*)$/.exec(path) ?? [];
  const bare = stripLocale(pathname);
  if (locale === DEFAULT_LOCALE) return bare + suffix;
  return `/${locale}${bare === '/' ? '' : bare}${suffix}`;
}

/**
 * Where a visitor lands on a full page load. A prefixed URL is always respected; an unprefixed
 * one opens in the visitor's preferred language.
 */
export function initialPath(pathname: string, preferred: Locale): string {
  return localeFromPath(pathname) === DEFAULT_LOCALE ? localizePath(pathname, preferred) : pathname;
}
