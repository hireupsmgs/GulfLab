import type { createBrowserRouter } from 'react-router';
import { stripLocale } from '@/config/localePath';
import { ROUTES } from './routes';

type Router = Pick<ReturnType<typeof createBrowserRouter>, 'subscribe'>;

/** True when a navigation opens or leaves the search page (not when only its language changes). */
export function isSearchTransition(from: string, to: string): boolean {
  return (stripLocale(from) === ROUTES.search) !== (stripLocale(to) === ROUTES.search);
}

/**
 * The router repeats a view transition on back and forward, sometimes also for a navigation that
 * never asked for one (closing the chat, for example). This marks on <html> whether the one about
 * to start is the search transition; src/styles/motion.css animates only that.
 * Call it before the router is rendered, so the mark is set before the page is captured.
 */
export function trackPageTransitions(router: Router, root = document.documentElement): void {
  router.subscribe((_state, { viewTransitionOpts }) => {
    if (!viewTransitionOpts) return;
    const { currentLocation, nextLocation } = viewTransitionOpts;
    root.toggleAttribute(
      'data-search-transition',
      isSearchTransition(currentLocation.pathname, nextLocation.pathname),
    );
  });
}
