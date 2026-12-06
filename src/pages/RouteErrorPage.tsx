import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { PageError } from './PageStates';

/**
 * Router-level error page (failed page chunk, render error inside a route). Shows generic copy
 * only; the actual error goes to the console in development and is never rendered.
 */
export function RouteErrorPage() {
  const error = useRouteError();

  useEffect(() => {
    if (import.meta.env.DEV) console.error('Route error', error);
  }, [error]);

  return (
    <PageError
      onRetry={() => {
        window.location.reload();
      }}
    />
  );
}
