/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLocalContent } from '@/content/localContent';
import { mapHomeContent } from '@/content/mappers/home';
import { isVisible } from '@/content/visibility';
import { homeContentSchema } from './home';

async function loadHome() {
  return homeContentSchema.parse(await loadLocalContent('home', 'en'));
}

describe('home content', () => {
  it('validates against the schema', async () => {
    const result = homeContentSchema.safeParse(await loadLocalContent('home', 'en'));

    expect(result.error?.issues ?? []).toEqual([]);
  });

  it('marks the design’s placeholder sections as drafts', async () => {
    const home = await loadHome();

    expect(home.testimonials?.status).toBe('draft');
    expect(home.faq?.status).toBe('draft');
  });

  it('hides draft sections in production and shows them in development', async () => {
    const home = await loadHome();

    const production = mapHomeContent(home, false);
    expect(production.testimonials).toBeNull();
    expect(production.faq).toBeNull();
    expect(production.services.items).toHaveLength(6);

    const development = mapHomeContent(home, true);
    expect(development.testimonials?.items.length).toBeGreaterThan(0);
    expect(development.faq?.items.length).toBeGreaterThan(0);
  });

  it('never lets dummy copy into published sections', async () => {
    const home = await loadHome();
    const published = JSON.stringify(mapHomeContent(home, false));

    expect(published).not.toMatch(/lorem ipsum|ui kit/i);
  });

  it('only references images that the image pipeline produces or that are in public/images', async () => {
    const home = await loadHome();
    const script = readFileSync(
      path.join(import.meta.dirname, '../../../scripts/optimize-images.mjs'),
      'utf8',
    );
    const publicImages = path.join(import.meta.dirname, '../../../public/images');
    const sources = [
      ...JSON.stringify(home).matchAll(/"\/images\/(([\w-]+?)(?:-\d+)?\.(?:webp|svg))"/g),
    ].map(([, file = '', name = '']) => ({ file, name }));

    for (const { file, name } of sources) {
      // Provided as-is (e.g. the client's SVG exports), or named by the pipeline directly
      // (out: 'x') or via the icon list (`icon-${name}`).
      const known =
        existsSync(path.join(publicImages, file)) ||
        script.includes(`out: '${name}'`) ||
        script.includes(`'${name.replace(/^icon-/, '')}'`);
      expect(known, `"${file}" is neither in public/images nor produced by the pipeline`).toBe(
        true,
      );
    }
  });
});

describe('isVisible', () => {
  it('always shows published content and shows drafts only when allowed', () => {
    expect(isVisible('published', false)).toBe(true);
    expect(isVisible('draft', false)).toBe(false);
    expect(isVisible('draft', true)).toBe(true);
  });
});

describe('optional draft sections', () => {
  it('maps content without testimonials or FAQ (stripped from the build or omitted by the API)', async () => {
    const withoutDrafts = { ...(await loadHome()), testimonials: undefined, faq: undefined };

    const mapped = mapHomeContent(homeContentSchema.parse(withoutDrafts), true);

    expect(mapped.testimonials).toBeNull();
    expect(mapped.faq).toBeNull();
  });
});
