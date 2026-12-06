import { describe, expect, it } from 'vitest';
import { stripDraftContent, stripDraftSections } from './stripDraftContent';

const CONTENT_ID = '/repo/src/content/en/home.json';

describe('stripDraftSections', () => {
  it('removes top-level sections marked as drafts and keeps everything else', () => {
    const input = JSON.stringify({
      hero: { title: 'Gulf Laboratories' },
      testimonials: { status: 'draft', items: ['Lorem ipsum'] },
      faq: { status: 'published', items: [] },
    });

    expect(JSON.parse(stripDraftSections(input))).toEqual({
      hero: { title: 'Gulf Laboratories' },
      faq: { status: 'published', items: [] },
    });
  });

  it('returns the exact input when there is nothing to strip', () => {
    const input = '{\n  "hero": { "title": "x" }\n}';

    expect(stripDraftSections(input)).toBe(input);
  });
});

describe('stripDraftContent plugin', () => {
  const plugin = stripDraftContent();
  const transform = plugin.transform as (code: string, id: string) => { code: string } | null;

  it('runs only in production builds, before Vite parses JSON', () => {
    expect(plugin.apply).toBe('build');
    expect(plugin.enforce).toBe('pre');
  });

  it('strips drafts from content files only', () => {
    const json = JSON.stringify({ faq: { status: 'draft' }, cta: { title: 'Hi' } });

    expect(JSON.parse(transform(json, CONTENT_ID)?.code ?? '{}')).toEqual({ cta: { title: 'Hi' } });
    expect(transform(json, '/repo/package.json')).toBeNull();
    expect(transform(json, '/repo/src/content/registry.ts')).toBeNull();
  });
});
