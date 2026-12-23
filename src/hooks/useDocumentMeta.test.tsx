import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as EnvModule from '@/config/env';
import { useDocumentMeta } from './useDocumentMeta';

// A configured site URL turns on the canonical and og:url tags.
vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return { ...actual, env: { ...actual.env, siteUrl: 'https://gulflabs.example' } };
});

function renderAt(pathname: string, meta: Parameters<typeof useDocumentMeta>[0]) {
  return renderHook(
    () => {
      useDocumentMeta(meta);
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={[pathname]}>{children}</MemoryRouter>
      ),
    },
  );
}

const head = (selector: string, attribute: string) =>
  document.head.querySelector(selector)?.getAttribute(attribute);

describe('useDocumentMeta with VITE_SITE_URL set', () => {
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('sets the canonical URL and og:url from the site URL and current path', () => {
    renderAt('/drilling', { title: 'Drilling', description: 'Borehole drilling.' });

    expect(head('link[rel="canonical"]', 'href')).toBe('https://gulflabs.example/drilling');
    expect(head('meta[property="og:url"]', 'content')).toBe('https://gulflabs.example/drilling');
  });

  it('links every language version and names the language of the page', () => {
    renderAt('/ar/drilling', { title: 'الحفر', description: 'حفر الآبار.' });

    expect(head('link[rel="canonical"]', 'href')).toBe('https://gulflabs.example/ar/drilling');
    expect(head('link[hreflang="en"]', 'href')).toBe('https://gulflabs.example/drilling');
    expect(head('link[hreflang="ar"]', 'href')).toBe('https://gulflabs.example/ar/drilling');
    expect(head('link[hreflang="x-default"]', 'href')).toBe('https://gulflabs.example/drilling');
    expect(head('meta[property="og:locale"]', 'content')).toBe('ar_QA');
  });

  it('updates existing tags in place instead of adding duplicates', () => {
    const canonical = Object.assign(document.createElement('link'), {
      rel: 'canonical',
      href: 'https://gulflabs.example/',
    });
    document.head.append(canonical);

    renderAt('/news', { title: 'News', description: 'Latest news.' });

    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(canonical.getAttribute('href')).toBe('https://gulflabs.example/news');
  });

  it('adds noindex when asked and removes it again for indexable pages', () => {
    const { rerender } = renderHook(
      ({ noindex }: { noindex: boolean }) => {
        useDocumentMeta({ title: 'Page', description: 'Text.', noindex });
      },
      {
        initialProps: { noindex: true },
        wrapper: ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>,
      },
    );
    expect(head('meta[name="robots"]', 'content')).toBe('noindex');

    rerender({ noindex: false });

    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});
