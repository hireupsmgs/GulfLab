import { useQueryClient } from '@tanstack/react-query';
import type { Panel } from '@/config/constants';
import { prefetchContent } from '@/content/prefetch';
import { useLocale } from '@/i18n/LocaleContext';

/** The code of each view that opens with an animation. */
export const VIEW_CODE = {
  chat: () => import('@/components/panels/chat/ChatPanel'),
  contact: () => import('@/components/panels/contact/ContactPanel'),
  quote: () => import('@/components/panels/quote/QuotePanel'),
  search: () => import('@/pages/SearchPage'),
} as const satisfies Record<Panel | 'search', () => Promise<unknown>>;

/**
 * Spread on the link that opens a view: its code and text start loading when the pointer or the
 * focus reaches the link, so the view can open the moment it is pressed. A failed download is
 * ignored here; opening the view tries again and shows its own error.
 */
export function usePreload(view: keyof typeof VIEW_CODE) {
  const queryClient = useQueryClient();
  const locale = useLocale();
  const start = () => {
    VIEW_CODE[view]().catch(() => undefined);
    prefetchContent(
      queryClient,
      view === 'search' ? ['pages', 'home', 'tools'] : ['tools'],
      locale,
    );
  };
  return { onPointerEnter: start, onFocus: start };
}
