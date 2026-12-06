import { DEFAULT_LOCALE, type Locale } from '@/config/constants';
import type { ContentNamespace } from './registry';

/**
 * Lazily imports bundled JSON. Each locale/namespace becomes its own chunk, so e.g. Arabic
 * content is never downloaded by English visitors. This is also the offline fallback
 * the API layer (Phase 7) falls back to.
 */
const modules = import.meta.glob<{ default: unknown }>('./*/*.json');

export class ContentNotFoundError extends Error {
  override name = 'ContentNotFoundError';
}

/** Returns raw (unvalidated) JSON for a namespace, falling back to the default locale. */
export async function loadLocalContent(
  namespace: ContentNamespace,
  locale: Locale,
): Promise<unknown> {
  const loader =
    modules[`./${locale}/${namespace}.json`] ?? modules[`./${DEFAULT_LOCALE}/${namespace}.json`];

  if (!loader) {
    throw new ContentNotFoundError(`No local content for namespace "${namespace}"`);
  }

  const module = await loader();
  return module.default;
}
