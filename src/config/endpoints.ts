import type { ContentNamespace } from '@/content/registry';
import type { Locale } from './constants';

/**
 * Every API URL the app calls, in one place. The response for each content endpoint has
 * exactly the shape of the matching local file (src/content/<locale>/<namespace>.json); see
 * docs/CONTENT_API.md. If the backend chooses different paths, only this file changes.
 */
export function contentEndpoint(
  apiBaseUrl: string,
  locale: Locale,
  namespace: ContentNamespace,
): string {
  const base = apiBaseUrl.replace(/\/+$/, '');
  return `${base}/content/${encodeURIComponent(locale)}/${encodeURIComponent(namespace)}`;
}
