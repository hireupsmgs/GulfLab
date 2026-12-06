import { ErrorState } from '@/components/common/ErrorState/ErrorState';
import { PageSkeleton } from '@/components/common/PageSkeleton/PageSkeleton';
import { FALLBACK_TEXT } from '@/config/fallbackText';
import { useContent } from '@/hooks/useContent';

/** Page-level loading state, labelled from content when available. */
export function PageLoading() {
  const states = useContent('common.states');
  return <PageSkeleton label={states.data?.loading ?? FALLBACK_TEXT.loading} />;
}

/** Page-level error state with retry; generic copy only, never error details. */
export function PageError({ onRetry }: { onRetry: () => void }) {
  const states = useContent('common.states');
  const notFound = useContent('common.notFound');
  return (
    <ErrorState
      title={states.data?.errorTitle ?? FALLBACK_TEXT.errorTitle}
      message={states.data?.error ?? FALLBACK_TEXT.errorMessage}
      retry={{ label: states.data?.retry ?? FALLBACK_TEXT.retry, onRetry }}
      home={{ label: notFound.data?.cta.label ?? FALLBACK_TEXT.home, href: '/' }}
    />
  );
}
