import type { Locale } from './constants';

interface FallbackText {
  errorTitle: string;
  errorMessage: string;
  retry: string;
  home: string;
  loading: string;
}

/**
 * Last-resort text, used ONLY when the content layer itself is unavailable (e.g. the error
 * boundary caught a failure while loading content). Everything else comes from src/content.
 * Keep this list minimal.
 */
export const FALLBACK_TEXT: Readonly<Record<Locale, FallbackText>> = {
  en: {
    errorTitle: 'Something went wrong',
    errorMessage: 'Please try again, or come back later.',
    retry: 'Try again',
    home: 'Back to home',
    loading: 'Loading…',
  },
  ar: {
    errorTitle: 'حدث خطأ ما',
    errorMessage: 'يرجى المحاولة مرة أخرى أو العودة لاحقًا.',
    retry: 'حاول مرة أخرى',
    home: 'العودة إلى الرئيسية',
    loading: 'جارٍ التحميل…',
  },
};
