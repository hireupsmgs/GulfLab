import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { env } from '@/config/env';

export interface DocumentMeta {
  title: string;
  description: string;
  /** Ask search engines not to index this page (placeholders, 404). */
  noindex?: boolean;
}

/** Updates (or creates) a <meta>/<link> tag in <head>; the static ones in index.html are reused. */
function upsertHeadTag(
  selector: string,
  create: () => HTMLElement,
  attribute: string,
  value: string,
) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.append(element);
  }
  element.setAttribute(attribute, value);
}

function metaTag(key: 'name' | 'property', name: string) {
  return () => {
    const meta = document.createElement('meta');
    // setAttribute, not a property: <meta> has a `name` property but no `property` one, so
    // assigning `property` would never reach the HTML and og:* tags would be unlabelled.
    meta.setAttribute(key, name);
    return meta;
  };
}

/**
 * Sets the page title, description, canonical URL and Open Graph tags for the current route.
 * Done imperatively so index.html's defaults (seen by crawlers without JS) are updated in place
 * rather than duplicated.
 */
export function useDocumentMeta({ title, description, noindex = false }: DocumentMeta): void {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title;
    const robots = document.head.querySelector('meta[name="robots"]');
    if (noindex) {
      upsertHeadTag('meta[name="robots"]', metaTag('name', 'robots'), 'content', 'noindex');
    } else {
      robots?.remove();
    }
    upsertHeadTag(
      'meta[name="description"]',
      metaTag('name', 'description'),
      'content',
      description,
    );
    upsertHeadTag('meta[property="og:title"]', metaTag('property', 'og:title'), 'content', title);
    upsertHeadTag(
      'meta[property="og:description"]',
      metaTag('property', 'og:description'),
      'content',
      description,
    );

    if (env.siteUrl) {
      const url = `${env.siteUrl}${pathname}`;
      upsertHeadTag(
        'link[rel="canonical"]',
        () => Object.assign(document.createElement('link'), { rel: 'canonical' }),
        'href',
        url,
      );
      upsertHeadTag('meta[property="og:url"]', metaTag('property', 'og:url'), 'content', url);
    }
  }, [title, description, noindex, pathname]);
}
