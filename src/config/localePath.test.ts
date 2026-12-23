import { describe, expect, it } from 'vitest';
import { initialPath, localeFromPath, localizePath, stripLocale } from './localePath';

describe('localeFromPath', () => {
  it.each([
    ['/', 'en'],
    ['/drilling', 'en'],
    ['/ar', 'ar'],
    ['/ar/drilling', 'ar'],
    ['/archive', 'en'],
  ])('%s → %s', (path, locale) => {
    expect(localeFromPath(path)).toBe(locale);
  });
});

describe('stripLocale', () => {
  it('removes only a whole language segment', () => {
    expect(stripLocale('/ar')).toBe('/');
    expect(stripLocale('/ar/drilling')).toBe('/drilling');
    expect(stripLocale('/archive')).toBe('/archive');
  });
});

describe('localizePath', () => {
  it.each([
    ['/', 'ar', '/ar'],
    ['/drilling', 'ar', '/ar/drilling'],
    ['/ar/drilling', 'ar', '/ar/drilling'],
    ['/ar/drilling', 'en', '/drilling'],
    ['/ar', 'en', '/'],
    ['/news?page=2#top', 'ar', '/ar/news?page=2#top'],
    ['/?q=a', 'ar', '/ar?q=a'],
  ] as const)('%s in %s → %s', (path, locale, expected) => {
    expect(localizePath(path, locale)).toBe(expected);
  });
});

describe('initialPath', () => {
  it('opens unprefixed URLs in the preferred language and respects prefixed ones', () => {
    expect(initialPath('/drilling', 'en')).toBe('/drilling');
    expect(initialPath('/drilling', 'ar')).toBe('/ar/drilling');
    expect(initialPath('/ar/drilling', 'en')).toBe('/ar/drilling');
  });
});
