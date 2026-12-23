import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { localeFromPath } from '@/config/localePath';
import { applyDocumentLocale } from '@/i18n/documentLocale';
import { LocaleContext } from '@/i18n/LocaleContext';
import { storeLocale } from '@/i18n/localeStorage';

/** Reads the language from the URL for every route, and keeps <html lang dir> in step with it. */
export function LocaleLayout() {
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);

  // Layout effect: the direction changes in the same frame as the text.
  useLayoutEffect(() => {
    applyDocumentLocale(locale);
    storeLocale(locale);
  }, [locale]);

  return (
    <LocaleContext value={locale}>
      <Outlet />
    </LocaleContext>
  );
}
