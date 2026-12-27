import type { Plugin } from 'vite';
import { PLACEHOLDER_PAGES, ROUTES, type RouteKey } from '../src/app/routes.ts';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../src/config/constants.ts';
import { localizePath } from '../src/config/localePath.ts';

/**
 * Pages worth indexing: every route except "coming soon" placeholders (thin content, marked
 * noindex in the page). As placeholders are built and removed from PLACEHOLDER_PAGES they join
 * the sitemap automatically.
 */
export function indexablePaths(): string[] {
  const placeholders = new Set<RouteKey>(PLACEHOLDER_PAGES);
  return (
    (Object.keys(ROUTES) as RouteKey[])
      // Search results are generated per visitor and marked noindex; contact is a redirect.
      .filter((key) => !placeholders.has(key) && key !== 'search' && key !== 'contact')
      .map((key) => ROUTES[key])
  );
}

export function renderRobotsTxt(siteUrl: string | undefined): string {
  const lines = ['User-agent: *', 'Allow: /'];
  if (siteUrl) lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Every page once per language, each entry listing all its language versions. */
export function renderSitemapXml(siteUrl: string, paths: string[], lastmod: string): string {
  const urls = paths.flatMap((path) => {
    const versions = [
      ...SUPPORTED_LOCALES.map((locale) => [locale, localizePath(path, locale)] as const),
      ['x-default', localizePath(path, DEFAULT_LOCALE)] as const,
    ];
    const alternates = versions.map(
      ([hreflang, href]) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(siteUrl + href)}"/>`,
    );
    return SUPPORTED_LOCALES.map((locale) =>
      [
        '  <url>',
        `    <loc>${escapeXml(siteUrl + localizePath(path, locale))}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        ...alternates,
        '  </url>',
      ].join('\n'),
    );
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * PRODUCTION BUILDS: writes robots.txt and, when VITE_SITE_URL is set, sitemap.xml (a sitemap
 * needs absolute URLs, so without a site URL it is skipped with a warning).
 */
export function seoFiles(siteUrl: string | undefined): Plugin {
  const base = siteUrl?.replace(/\/+$/, '');
  return {
    name: 'gulf-labs:seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: renderRobotsTxt(base) });
      if (!base) {
        this.warn('VITE_SITE_URL is not set: sitemap.xml was not generated.');
        return;
      }
      const lastmod = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemapXml(base, indexablePaths(), lastmod),
      });
    },
  };
}
