import type { LinkContent } from '@/types/content';

/** Page labels that contain every word typed, case-insensitively. Empty query → every page. */
export function filterPages(pages: LinkContent[], query: string): LinkContent[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  return pages.filter((page) => {
    if (seen.has(page.href)) return false;
    seen.add(page.href);
    const label = page.label.toLocaleLowerCase();
    return words.every((word) => label.includes(word));
  });
}
