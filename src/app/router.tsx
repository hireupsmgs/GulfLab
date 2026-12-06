import type { QueryClient } from '@tanstack/react-query';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { prefetchContent } from '@/content/prefetch';
import type { ContentNamespace } from '@/content/registry';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { AppLayout, AppLayoutFallback } from './layout/AppLayout';
import { PLACEHOLDER_PAGES, ROUTES } from './routes';

/**
 * A route loader that starts downloading the route's content and returns at once, so content
 * loads in parallel with the lazy page chunk without ever delaying navigation.
 */
function prefetching(queryClient: QueryClient | undefined, namespaces: ContentNamespace[]) {
  if (!queryClient) return undefined;
  return () => {
    prefetchContent(queryClient, namespaces);
    return null;
  };
}

/**
 * Development-only routes. `import.meta.env.DEV` is replaced with `false` in production builds,
 * so this array and its dynamic import are removed entirely: the gallery never ships.
 */
const devOnlyRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/__gallery',
        lazy: async () => ({ Component: (await import('@/dev/GalleryPage')).GalleryPage }),
      },
    ]
  : [];

/**
 * The route tree. Each page is lazy-loaded into its own chunk (placeholders share one).
 * With a QueryClient, routes also prefetch their content (see `prefetching`).
 */
export function buildRoutes(queryClient?: QueryClient): RouteObject[] {
  const placeholderRoutes: RouteObject[] = PLACEHOLDER_PAGES.map((pageKey) => ({
    path: ROUTES[pageKey],
    loader: prefetching(queryClient, ['pages']),
    lazy: async () => {
      const { PlaceholderPage } = await import('@/pages/PlaceholderPage');
      return {
        Component: function Placeholder() {
          return <PlaceholderPage pageKey={pageKey} />;
        },
      };
    },
  }));

  return [
    {
      Component: AppLayout,
      HydrateFallback: AppLayoutFallback,
      ErrorBoundary: RouteErrorPage,
      // Header and footer content, needed on every page.
      loader: prefetching(queryClient, ['common']),
      children: [
        {
          // Errors inside a page keep the header and footer around the error message.
          ErrorBoundary: RouteErrorPage,
          children: [
            {
              index: true,
              loader: prefetching(queryClient, ['pages', 'home']),
              lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }),
            },
            ...placeholderRoutes,
            ...devOnlyRoutes,
            {
              path: '*',
              loader: prefetching(queryClient, ['pages']),
              lazy: async () => ({
                Component: (await import('@/pages/NotFoundPage')).NotFoundPage,
              }),
            },
          ],
        },
      ],
    },
  ];
}

/** Route tree without prefetching (tests render it with their own providers). */
export const routes: RouteObject[] = buildRoutes();

export function createAppRouter(queryClient: QueryClient) {
  return createBrowserRouter(buildRoutes(queryClient));
}
