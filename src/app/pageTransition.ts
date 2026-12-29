import type { createBrowserRouter } from 'react-router';
import { stripBase } from '@/config/basePath';
import { stripLocale } from '@/config/localePath';
import { ROUTES } from './routes';

type Router = Pick<ReturnType<typeof createBrowserRouter>, 'subscribe'>;

/** Whether a navigation opens or leaves the search page (null when only its language changes). */
export function searchTransition(from: string, to: string): 'open' | 'close' | null {
  const wasSearch = stripLocale(from) === ROUTES.search;
  const isSearch = stripLocale(to) === ROUTES.search;
  if (wasSearch === isSearch) return null;
  return isSearch ? 'open' : 'close';
}

/**
 * The router repeats a view transition on back and forward, sometimes also for a navigation that
 * never asked for one (closing the chat, for example). This marks on <html> whether the one about
 * to start opens or closes the search page; src/styles/motion.css animates only those.
 * Call it before the router is rendered, so the mark is set before the page is captured.
 */
export function trackPageTransitions(router: Router, root = document.documentElement): void {
  router.subscribe(({ location }, { viewTransitionOpts }) => {
    if (!viewTransitionOpts) return;
    // Going back, the router may give these two swapped: the new page is the current location.
    const { currentLocation, nextLocation } = viewTransitionOpts;
    const from = nextLocation === location ? currentLocation : nextLocation;
    const transition = searchTransition(stripBase(from.pathname), stripBase(location.pathname));
    if (transition) root.dataset.searchTransition = transition;
    else delete root.dataset.searchTransition;
  });
}
