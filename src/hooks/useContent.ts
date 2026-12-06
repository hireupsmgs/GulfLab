import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { env } from '@/config/env';
import { contentKeys } from '@/content/queryKeys';
import {
  parseContentPath,
  type ContentAt,
  type ContentNamespace,
  type ContentOf,
  type ContentPath,
} from '@/content/registry';
import { getContent } from '@/services/contentService';

/**
 * Typed access to a slice of content, e.g. `useContent('common.footer')`.
 * Returns TanStack Query state (data, isPending, isError, refetch) so components can show
 * skeletons and error states. The whole namespace is fetched and cached once; each call
 * selects its slice.
 */
export function useContent<P extends ContentPath>(path: P): UseQueryResult<ContentAt<P>> {
  const { namespace, key } = parseContentPath(path);
  // Until the locale provider lands, every visitor gets the configured default locale.
  const locale = env.defaultLocale;

  return useQuery({
    queryKey: contentKeys.namespace(locale, namespace),
    // TanStack's signal cancels the API request if the component unmounts or the key changes.
    queryFn: ({ signal }) => getContent(namespace, locale, { signal }),
    select: (content) => (content as Record<string, unknown>)[key] as ContentAt<P>,
  });
}

/**
 * A whole content namespace at once, e.g. `useContentNamespace('home')` for a page that renders
 * most of it. Shares the same cache entry as useContent().
 */
export function useContentNamespace<N extends ContentNamespace>(
  namespace: N,
): UseQueryResult<ContentOf<N>> {
  const locale = env.defaultLocale;
  return useQuery({
    queryKey: contentKeys.namespace(locale, namespace),
    // TanStack's signal cancels the API request if the component unmounts or the key changes.
    queryFn: ({ signal }) => getContent(namespace, locale, { signal }),
  });
}
