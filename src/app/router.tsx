import type { QueryClient } from '@tanstack/react-query';
import {
  createBrowserRouter,
  redirect,
  type LoaderFunctionArgs,
  type RouteObject,
} from 'react-router';
import { BASE_PATH, stripBase } from '@/config/basePath';
import { PANEL_PARAM, SUPPORTED_LOCALES } from '@/config/constants';
import { localeFromPath, localizePath } from '@/config/localePath';
import { loadContent, prefetchContent } from '@/content/prefetch';
import type { ContentNamespace } from '@/content/registry';
import { PageLoading } from '@/pages/PageStates';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { AppLayout, AppLayoutFallback } from './layout/AppLayout';
import { LocaleLayout } from './layout/LocaleLayout';
import { trackPageTransitions } from './pageTransition';
import { PLACEHOLDER_PAGES, ROUTES } from './routes';

/**
 * A route loader that starts downloading the route's content and returns at once, so content
 * loads in parallel with the lazy page chunk without ever delaying navigation.
 */
function prefetching(queryClient: QueryClient | undefined, namespaces: ContentNamespace[]) {
  if (!queryClient) return undefined;
  return ({ request }: LoaderFunctionArgs) => {
    const locale = localeFromPath(stripBase(new URL(request.url).pathname));
    prefetchContent(queryClient, namespaces, locale);
    return null;
  };
}

/** Longest wait for the search page's content before showing it anyway (with its skeleton). */
const SEARCH_WAIT_MS = 1_000;

/**
 * Search opens with an animation, so its loader waits for the content: the page fades in complete
 * instead of as a skeleton. The content is normally cached, so there is nothing to wait for.
 */
function loadingSearch(queryClient: QueryClient | undefined) {
  if (!queryClient) return undefined;
  return async ({ request }: LoaderFunctionArgs) => {
    const locale = localeFromPath(stripBase(new URL(request.url).pathname));
    await Promise.race([
      loadContent(queryClient, ['common', 'pages', 'home', 'tools'], locale),
      new Promise((resolve) => setTimeout(resolve, SEARCH_WAIT_MS)),
    ]);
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
 * Every page exists once per language: "/drilling" and "/ar/drilling" (see config/localePath.ts).
 * With a QueryClient, routes also prefetch their content (see `prefetching`).
 */
export function buildRoutes(queryClient?: QueryClient): RouteObject[] {
  const pageRoutes: RouteObject[] = SUPPORTED_LOCALES.flatMap((locale) => [
    {
      path: localizePath(ROUTES.home, locale),
      loader: prefetching(queryClient, ['pages', 'home']),
      lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }),
    },
    {
      path: localizePath(ROUTES.search, locale),
      loader: loadingSearch(queryClient),
      // Typing only changes the query ("?q="): nothing to load again.
      shouldRevalidate: ({ currentUrl, nextUrl }) => currentUrl.pathname !== nextUrl.pathname,
      lazy: async () => ({ Component: (await import('@/pages/SearchPage')).SearchPage }),
    },
    {
      // The design has no contact page: the form opens over the page, and closing it shows home.
      path: localizePath(ROUTES.contact, locale),
      Component: PageLoading, // until the redirect is done
      loader: () => redirect(localizePath(`${ROUTES.home}?${PANEL_PARAM}=contact`, locale)),
    },
    ...PLACEHOLDER_PAGES.map((pageKey) => ({
      path: localizePath(ROUTES[pageKey], locale),
      loader: prefetching(queryClient, ['pages']),
      lazy: async () => {
        const { PlaceholderPage } = await import('@/pages/PlaceholderPage');
        return {
          Component: function Placeholder() {
            return <PlaceholderPage pageKey={pageKey} />;
          },
        };
      },
    })),
  ]);

  return [
    {
      Component: LocaleLayout,
      children: [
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
                ...pageRoutes,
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
      ],
    },
  ];
}

/** Route tree without prefetching (tests render it with their own providers). */
export const routes: RouteObject[] = buildRoutes();

export function createAppRouter(queryClient: QueryClient) {
  const router = createBrowserRouter(buildRoutes(queryClient), { basename: BASE_PATH });
  trackPageTransitions(router);
  return router;
}
