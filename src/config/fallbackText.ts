/**
 * Last-resort English text, used ONLY when the content layer itself is unavailable
 * (e.g. the error boundary caught a failure while loading content). Everything else
 * comes from src/content. Keep this list minimal.
 */
export const FALLBACK_TEXT = {
  errorTitle: 'Something went wrong',
  errorMessage: 'Please try again, or come back later.',
  retry: 'Try again',
  home: 'Back to home',
  loading: 'Loading…',
} as const;
