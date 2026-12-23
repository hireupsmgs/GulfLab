import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { MAIN_CONTENT_ID } from '@/config/constants';
import { stripLocale } from '@/config/localePath';

/**
 * After in-app navigation (not the first load), moves focus to the new page's <h1> so screen
 * reader and keyboard users start at the new content, like a full page load would. Switching the
 * language keeps the same page, so focus stays on the language switcher.
 */
export function RouteFocus() {
  const pathname = stripLocale(useLocation().pathname);
  // Compare paths instead of a "first render" flag, so StrictMode's double effect is harmless.
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const main = document.getElementById(MAIN_CONTENT_ID);
    // The page already placed the focus itself (the search field).
    if (main && main !== document.activeElement && main.contains(document.activeElement)) return;
    const heading = main?.querySelector<HTMLElement>('h1');
    if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    (heading ?? main)?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
