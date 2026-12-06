import { useContent } from '@/hooks/useContent';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { PageMeta as PageMetaContent } from '@/types/content';

const TITLE_TOKEN = '{title}';

export interface PageMetaProps {
  meta: PageMetaContent;
  /** The home page uses its title as-is (no "| Gulf Laboratories" suffix). */
  isHome?: boolean;
  /** Keep the page out of search results (e.g. "coming soon" placeholders, 404). */
  noindex?: boolean;
}

/** Applies a route's title and description to the document. Renders nothing. */
export function PageMeta({ meta, isHome = false, noindex = false }: PageMetaProps) {
  const template = useContent('pages.titleTemplate');
  const title =
    isHome || !template.data ? meta.title : template.data.replace(TITLE_TOKEN, meta.title);

  useDocumentMeta({ title, description: meta.description, noindex });
  return null;
}
