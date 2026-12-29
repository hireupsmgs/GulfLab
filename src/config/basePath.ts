/**
 * The folder the site is served from: https://hireups.net/GulfLaboratories/. This is the only
 * place to change it ('/' = the root of a domain); then rebuild. Starts and ends with a slash.
 *
 * Used by Vite (`base`), the router (`basename`) and the web server (server.mjs). Everything else
 * in the app works with site paths ("/drilling"), which router links and CSS files handle on
 * their own. Only plain addresses, such as an image's `src`, need `withBase`.
 */
export const BASE_PATH = '/GulfLaboratories/';

const PREFIX = BASE_PATH.slice(0, -1);

/** Site path → address in the browser: "/images/a.webp" → "/GulfLaboratories/images/a.webp". */
export function withBase(path: string): string {
  return path.startsWith('/') ? PREFIX + path : path;
}

/** Address in the browser → site path: "/GulfLaboratories/ar" → "/ar". */
export function stripBase(pathname: string): string {
  if (pathname === PREFIX) return '/';
  return pathname.startsWith(BASE_PATH) ? pathname.slice(PREFIX.length) : pathname;
}
