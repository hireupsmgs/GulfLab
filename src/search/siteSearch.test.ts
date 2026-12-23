import { describe, expect, it } from 'vitest';
import { getContent } from '@/services/contentService';
import type { Locale } from '@/config/constants';
import { buildSearchIndex, searchSite } from './siteSearch';

async function indexFor(locale: Locale) {
  const [common, pages, home] = await Promise.all([
    getContent('common', locale),
    getContent('pages', locale),
    getContent('home', locale),
  ]);
  return { home, index: buildSearchIndex({ common, pages, home }) };
}

describe('site search', () => {
  it('finds services, pages and news, title matches first', async () => {
    const { index, home } = await indexFor('en');

    expect(searchSite(index, 'drilling')[0]).toMatchObject({ type: 'service', href: '/drilling' });
    expect(searchSite(index, 'WHO are').map((entry) => entry.href)).toContain('/who-we-are');
    const [news] = home.news.items;
    expect(searchSite(index, news?.title ?? '').map((entry) => entry.id)).toContain(news?.id);
  });

  it('needs every word to match, and finds nothing for an empty query', async () => {
    const { index } = await indexFor('en');

    expect(searchSite(index, 'drilling zzz')).toEqual([]);
    expect(searchSite(index, '   ')).toEqual([]);
  });

  it('sorts by date: newest first, undated pages last', async () => {
    const { index } = await indexFor('en');
    const dates = searchSite(index, 'a', 'date').map((entry) => entry.date ?? '');

    expect(dates.filter(Boolean).length).toBeGreaterThan(1);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('lists an award once, leaves out drafts and the search page itself', async () => {
    const { index } = await indexFor('en');
    const awards = index.filter((entry) => entry.type === 'award').map((entry) => entry.title);

    expect(new Set(awards).size).toBe(awards.length);
    expect(index.map((entry) => entry.href)).not.toContain('/search');
    expect(JSON.stringify(index)).not.toMatch(/lorem ipsum/i);
  });

  it('matches Arabic words whatever way hamza and taa marbuta are typed', async () => {
    const { index } = await indexFor('ar');

    expect(searchSite(index, 'الاغذيه').map((entry) => entry.href)).toContain('/food-analysis');
  });
});
