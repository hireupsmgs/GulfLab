import { ErrorState } from '@/components/common/ErrorState/ErrorState';
import { PageSkeleton } from '@/components/common/PageSkeleton/PageSkeleton';
import { FALLBACK_TEXT } from '@/config/fallbackText';
import { localizePath } from '@/config/localePath';
import { useContent } from '@/hooks/useContent';
import { useLocale } from '@/i18n/LocaleContext';

/** Page-level loading state, labelled from content when available. */
export function PageLoading() {
  const fallback = FALLBACK_TEXT[useLocale()];
  const states = useContent('common.states');
  return <PageSkeleton label={states.data?.loading ?? fallback.loading} />;
}

/** Page-level error state with retry; generic copy only, never error details. */
export function PageError({ onRetry }: { onRetry: () => void }) {
  const locale = useLocale();
  const fallback = FALLBACK_TEXT[locale];
  const states = useContent('common.states');
  const notFound = useContent('common.notFound');
  return (
    <ErrorState
      title={states.data?.errorTitle ?? fallback.errorTitle}
      message={states.data?.error ?? fallback.errorMessage}
      retry={{ label: states.data?.retry ?? fallback.retry, onRetry }}
      home={{ label: notFound.data?.cta.label ?? fallback.home, href: localizePath('/', locale) }}
    />
  );
}
