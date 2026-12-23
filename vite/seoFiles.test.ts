import { describe, expect, it } from 'vitest';
import { PLACEHOLDER_PAGES, ROUTES } from '../src/app/routes';
import { indexablePaths, renderRobotsTxt, renderSitemapXml, seoFiles } from './seoFiles';

describe('indexablePaths', () => {
  it('lists every route except "coming soon" placeholders', () => {
    const paths = indexablePaths();

    expect(paths).toContain(ROUTES.home);
    for (const key of PLACEHOLDER_PAGES) expect(paths).not.toContain(ROUTES[key]);
  });
});

describe('renderRobotsTxt', () => {
  it('allows crawling and points to the sitemap when the site URL is known', () => {
    expect(renderRobotsTxt('https://gulflaboratories.com')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://gulflaboratories.com/sitemap.xml\n',
    );
    expect(renderRobotsTxt(undefined)).toBe('User-agent: *\nAllow: /\n');
  });
});

describe('renderSitemapXml', () => {
  it('writes absolute, escaped URLs with a lastmod date', () => {
    const xml = renderSitemapXml('https://example.com', ['/', '/a&b'], '2026-12-02');

    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).toContain('<loc>https://example.com/ar</loc>');
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="ar" href="https://example.com/ar"/>',
    );
    expect(xml).toContain('<loc>https://example.com/</loc>');
    expect(xml).toContain('<loc>https://example.com/a&amp;b</loc>');
    expect(xml).toContain('<lastmod>2026-12-02</lastmod>');
  });
});

describe('seoFiles plugin', () => {
  interface Emitted {
    fileName: string;
    source: string;
  }
  function run(siteUrl: string | undefined) {
    const emitted: Emitted[] = [];
    const warnings: string[] = [];
    const plugin = seoFiles(siteUrl);
    const hook = plugin.generateBundle as (this: unknown) => void;
    hook.call({
      emitFile: (file: Emitted) => emitted.push(file),
      warn: (message: string) => warnings.push(message),
    });
    return { plugin, emitted, warnings };
  }

  it('emits robots.txt and sitemap.xml in production builds', () => {
    const { plugin, emitted } = run('https://example.com/');

    expect(plugin.apply).toBe('build');
    expect(emitted.map((file) => file.fileName)).toEqual(['robots.txt', 'sitemap.xml']);
    expect(emitted[1]?.source).toContain('<loc>https://example.com/</loc>');
  });

  it('skips the sitemap (with a warning) when VITE_SITE_URL is missing', () => {
    const { emitted, warnings } = run(undefined);

    expect(emitted.map((file) => file.fileName)).toEqual(['robots.txt']);
    expect(warnings[0]).toMatch(/VITE_SITE_URL/);
  });
});
