import { notifyManager, QueryClient } from '@tanstack/react-query';
import { startTransition } from 'react';

/*
 * Content arriving from the cache or network re-renders large sections. Delivering those updates
 * as React transitions lets React time-slice the work instead of blocking the main thread.
 */
notifyManager.setBatchNotifyFunction((callback) => {
  startTransition(callback);
});

const MINUTE_MS = 60_000;

/** Site content changes rarely: keep it fresh for 5 minutes and in memory for 30. */
export const QUERY_DEFAULTS = {
  STALE_TIME_MS: 5 * MINUTE_MS,
  GC_TIME_MS: 30 * MINUTE_MS,
  /**
   * Content queries don't retry: the content service already retries the API and then falls
   * back to bundled JSON, so a query only fails on a real bug. Users can still press "Try again".
   */
  RETRY_COUNT: 0,
} as const;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_DEFAULTS.STALE_TIME_MS,
        gcTime: QUERY_DEFAULTS.GC_TIME_MS,
        retry: QUERY_DEFAULTS.RETRY_COUNT,
        /*
         * A failed query stays failed until the user presses "Try again". Otherwise every newly
         * mounted observer refetches it, and since the loading and error screens read `common`
         * content themselves, a failing `common` loops loading ↔ error forever.
         */
        retryOnMount: false,
        refetchOnWindowFocus: false,
      },
    },
  });
}
