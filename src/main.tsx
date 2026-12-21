import { startTransition, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
// Italic axis for the hero's "Laboratories" (latin subset only loads when used).
import '@fontsource-variable/inter/wght-italic.css';
import '@/styles/tokens.css';
import '@/styles/reset.css';
import '@/styles/global.css';
import '@/styles/typography.css';
import { RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { createAppRouter } from '@/app/router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary/ErrorBoundary';
import { ErrorState } from '@/components/common/ErrorState/ErrorState';
import { FALLBACK_TEXT } from '@/config/fallbackText';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// One cache for the whole app: route loaders prefetch into it, components read from it.
const queryClient = createQueryClient();
const router = createAppRouter(queryClient);

// Outermost safety net: if even the router or content layer fails, show a minimal page
// (plain fallback text, since content may be what failed).
const appFallback = () => (
  <ErrorState
    title={FALLBACK_TEXT.errorTitle}
    message={FALLBACK_TEXT.errorMessage}
    retry={{
      label: FALLBACK_TEXT.retry,
      onRetry: () => {
        window.location.reload();
      },
    }}
    home={{ label: FALLBACK_TEXT.home, href: '/' }}
  />
);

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
