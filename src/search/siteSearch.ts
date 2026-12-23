import { ROUTES, type RouteKey } from '@/app/routes';
import type { CommonContent, HomeContent, PagesContent } from '@/types/content';

export type SearchEntryType = 'page' | 'service' | 'news' | 'award';
export type SearchSort = 'relevance' | 'date';

export interface SearchEntry {
  id: string;
  type: SearchEntryType;
  title: string;
  description: string;
  href: string;
  /** ISO date, for news and awards. */
  date?: string;
  source?: string;
  /** More text to find this entry by; not shown. */
  keywords: string;
}

/**
 * Lower case, and spelling variants people type interchangeably in Arabic made equal: hamza forms
 * of alef, taa marbuta/haa, alef maqsura/yaa; short vowels are dropped.
 */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

interface SearchSources {
  common: CommonContent;
  pages: PagesContent;
  home: HomeContent;
}

/**
 * Everything the site can find, built from the content the pages themselves show (API or bundled
 * files), so results always match the site and its language. Draft sections are never included.
 */
export function buildSearchIndex({ common, pages, home }: SearchSources): SearchEntry[] {
  const { location, contact } = common.footer;
  const texts = (items: { title: string; description: string }[]) =>
    items.map((item) => `${item.title} ${item.description}`);

  /** Text of the home page sections, listed under the page where that topic belongs. */
  const keywords: Partial<Record<RouteKey, string[]>> = {
    home: [
      home.hero.tagline,
      home.hero.intro,
      home.values.title,
      ...texts(home.values.items),
      home.whyChoose.title,
      ...texts(home.whyChoose.items),
      home.commitment.title,
      ...home.commitment.paragraphs,
    ],
    whoWeAre: [home.about.title, ...home.about.paragraphs],
    contact: [location.address, ...contact.items.map((item) => `${item.label} ${item.value}`)],
  };

  const services = new Map(home.services.items.map((item) => [item.href, item]));
  const pageEntries = (Object.keys(ROUTES) as RouteKey[]).flatMap((key): SearchEntry[] => {
    const meta = pages.routes[key];
    if (!meta || key === 'search') return [];
    const service = services.get(ROUTES[key]);
    return [
      {
        id: key,
        type: service ? 'service' : 'page',
        title: meta.heading,
        description: service?.description ?? meta.description,
        href: ROUTES[key],
        keywords: [meta.description, service?.label ?? '', ...(keywords[key] ?? [])].join(' '),
      },
    ];
  });

  const news = home.news.items.map((item): SearchEntry => ({
    id: item.id,
    type: 'news',
    title: item.title,
    description: '',
    href: item.href,
    date: item.date,
    source: item.source,
    keywords: `${home.news.tag} ${item.source}`,
  }));

  // The same award can be listed more than once on the home page; search shows it once.
  const seen = new Set<string>();
  const awards = (home.awards?.items ?? []).flatMap((item): SearchEntry[] => {
    const signature = `${item.title}|${item.date}`;
    if (seen.has(signature)) return [];
    seen.add(signature);
    return [
      {
        id: item.id,
        type: 'award',
        title: item.title,
        description: item.description,
        href: item.href,
        date: item.date,
        source: item.source,
        keywords: `${home.awards?.title ?? ''} ${item.source}`,
      },
    ];
  });

  return [...pageEntries, ...news, ...awards];
}

const SCORE = { titleStart: 10, title: 6, description: 3, keywords: 1 } as const;

/** How well one word matches an entry; 0 = not at all. */
function scoreWord(word: string, title: string, description: string, keywords: string): number {
  if (title.startsWith(word)) return SCORE.titleStart;
  if (title.includes(word)) return SCORE.title;
  if (description.includes(word)) return SCORE.description;
  return keywords.includes(word) ? SCORE.keywords : 0;
}

/**
 * Entries containing every word typed. By relevance (title matches first) or newest first, with
 * undated pages after the dated news and awards. An empty query finds nothing.
 */
export function searchSite(
  index: readonly SearchEntry[],
  query: string,
  sort: SearchSort = 'relevance',
): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const matches = index.flatMap((entry) => {
    const title = normalize(entry.title);
    const description = normalize(entry.description);
    const keywords = normalize(entry.keywords);
    const scores = words.map((word) => scoreWord(word, title, description, keywords));
    if (scores.includes(0)) return [];
    return [{ entry, score: scores.reduce((total, score) => total + score, 0) }];
  });

  // Array.sort is stable: equal entries keep the site's own order.
  return matches
    .sort((a, b) => {
      const byDate = (b.entry.date ?? '').localeCompare(a.entry.date ?? '');
      return (sort === 'date' && byDate) || b.score - a.score;
    })
    .map(({ entry }) => entry);
}
