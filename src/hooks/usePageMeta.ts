import type { PageKey } from '@/app/routes';
import { useContent } from '@/hooks/useContent';
import type { PageMeta } from '@/types/content';

export interface PageMetaState {
  meta: PageMeta | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
}

/** A route's title, description and heading from the `pages` content namespace. */
export function usePageMeta(key: PageKey): PageMetaState {
  const routes = useContent('pages.routes');
  return {
    meta: routes.data?.[key],
    isPending: routes.isPending,
    isError: routes.isError || (routes.isSuccess && !routes.data[key]),
    refetch: () => void routes.refetch(),
  };
}
