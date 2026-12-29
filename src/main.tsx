import { startTransition, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
// Italic axis for the hero's "Laboratories" (latin subset only loads when used).
import '@fontsource-variable/inter/wght-italic.css';
// Arabic letters (Inter has none). Only downloaded when a page is shown in Arabic.
import '@fontsource/ibm-plex-sans-arabic/arabic-300.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@/styles/tokens.css';
import '@/styles/reset.css';
import '@/styles/global.css';
import '@/styles/typography.css';
import '@/styles/interactions.css';
import '@/styles/motion.css';
import { RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { createAppRouter } from '@/app/router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary/ErrorBoundary';
import { ErrorState } from '@/components/common/ErrorState/ErrorState';
import { stripBase, withBase } from '@/config/basePath';
import { env } from '@/config/env';
import { FALLBACK_TEXT } from '@/config/fallbackText';
import { initialPath, localeFromPath, localizePath } from '@/config/localePath';
import { applyDocumentLocale } from '@/i18n/documentLocale';
import { readStoredLocale } from '@/i18n/localeStorage';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// Before the router starts: open the page in the visitor's language, with the right direction
// from the first paint.
const { search, hash } = window.location;
const pathname = stripBase(window.location.pathname);
const startPath = initialPath(pathname, readStoredLocale() ?? env.defaultLocale);
if (startPath !== pathname) {
  window.history.replaceState(window.history.state, '', withBase(startPath) + search + hash);
}
applyDocumentLocale(localeFromPath(startPath));

// One cache for the whole app: route loaders prefetch into it, components read from it.
const queryClient = createQueryClient();
const router = createAppRouter(queryClient);

// Outermost safety net: if even the router or content layer fails, show a minimal page
// (plain fallback text, since content may be what failed).
const appFallback = () => {
  const locale = localeFromPath(stripBase(window.location.pathname));
  const text = FALLBACK_TEXT[locale];
  return (
    <ErrorState
      title={text.errorTitle}
      message={text.errorMessage}
      retry={{
        label: text.retry,
        onRetry: () => {
          window.location.reload();
        },
      }}
      home={{ label: text.home, href: localizePath('/', locale) }}
    />
  );
};

// Rendered as a transition so React can split the first render into small slices instead of
// one long task (keeps the main thread responsive on slower phones).
const root = createRoot(rootElement);
startTransition(() => {
  root.render(
    <StrictMode>
      <ErrorBoundary fallback={appFallback}>
        <AppProviders client={queryClient}>
          <RouterProvider router={router} />
        </AppProviders>
      </ErrorBoundary>
    </StrictMode>,
  );
});
