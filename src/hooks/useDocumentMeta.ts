import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { DEFAULT_LOCALE, OG_LOCALE, SUPPORTED_LOCALES } from '@/config/constants';
import { env } from '@/config/env';
import { localeFromPath, localizePath } from '@/config/localePath';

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

/** <link rel="alternate" hreflang> for each language version, plus x-default. */
function setAlternates(siteUrl: string, pathname: string) {
  const versions = [
    ...SUPPORTED_LOCALES.map((locale) => ({ hreflang: locale, locale })),
    { hreflang: 'x-default', locale: DEFAULT_LOCALE },
  ];
  for (const { hreflang, locale } of versions) {
    upsertHeadTag(
      `link[rel="alternate"][hreflang="${hreflang}"]`,
      () => Object.assign(document.createElement('link'), { rel: 'alternate', hreflang }),
      'href',
      siteUrl + localizePath(pathname, locale),
    );
  }
}

/**
 * Sets the page title, description, canonical URL, language versions and Open Graph tags for the
 * current route.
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

    upsertHeadTag(
      'meta[property="og:locale"]',
      metaTag('property', 'og:locale'),
      'content',
      OG_LOCALE[localeFromPath(pathname)],
    );

    if (env.siteUrl && !noindex) {
      setAlternates(env.siteUrl, pathname);
    } else {
      // Pages kept out of search results don't advertise language versions.
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
        link.remove();
      });
    }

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
