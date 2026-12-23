import type { QueryClient } from '@tanstack/react-query';
import type { Locale } from '@/config/constants';
import { getContent } from '@/services/contentService';
import { contentKeys } from './queryKeys';
import type { ContentNamespace } from './registry';

/**
 * Loads content namespaces into the query cache and resolves when all are done. Never rejects:
 * failures are ignored here (the page shows its own loading/error state when it reads the
 * query). Fetches only what isn't cached or is stale.
 */
export async function loadContent(
  queryClient: QueryClient,
  namespaces: readonly ContentNamespace[],
  locale: Locale,
): Promise<void> {
  await Promise.all(
    namespaces.map((namespace) =>
      queryClient
        .query({
          queryKey: contentKeys.namespace(locale, namespace),
          queryFn: ({ signal }) => getContent(namespace, locale, { signal }),
        })
        .catch(() => undefined),
    ),
  );
}

/**
 * Starts loading content without waiting for it. Used by route loaders so content downloads run
 * in parallel with the page's code chunk instead of after it renders. Same key and fetcher as
 * useContent(), so the page then reads the cache.
 */
export function prefetchContent(
  queryClient: QueryClient,
  namespaces: readonly ContentNamespace[],
  locale: Locale,
): void {
  void loadContent(queryClient, namespaces, locale);
}
