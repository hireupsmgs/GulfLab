import type { Locale } from '@/config/constants';
import type { ContentNamespace } from './registry';

/** Query keys include the locale, so switching language never shows cached content from another. */
export const contentKeys = {
  all: ['content'] as const,
  namespace: (locale: Locale, namespace: ContentNamespace) =>
    [...contentKeys.all, locale, namespace] as const,
};
