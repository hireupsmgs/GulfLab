import type { QueryClient } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getContent } from '@/services/contentService';
import { contentKeys } from './queryKeys';
import type { ContentNamespace } from './registry';

/**
 * Starts loading content namespaces into the query cache without waiting for them. Used by
 * route loaders so content downloads run in parallel with the page's code chunk instead of
 * after it renders. Same key and fetcher as useContent(), so the page then reads the cache.
 */
export function prefetchContent(
  queryClient: QueryClient,
  namespaces: readonly ContentNamespace[],
): void {
  const locale = env.defaultLocale;
  for (const namespace of namespaces) {
    // Fetches only if not cached or stale; failures are ignored here (the page shows its own
    // loading/error state when it reads the query).
    queryClient
      .query({
        queryKey: contentKeys.namespace(locale, namespace),
        queryFn: ({ signal }) => getContent(namespace, locale, { signal }),
      })
      .catch(() => undefined);
  }
}
