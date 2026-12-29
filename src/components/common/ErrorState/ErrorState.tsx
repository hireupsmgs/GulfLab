import { Container } from '@/components/layout/Container/Container';
import { withBase } from '@/config/basePath';
import { cx } from '@/utils/cx';
import styles from './ErrorState.module.css';

export interface ErrorStateProps {
  title: string;
  message: string;
  /** Shown as a button when provided (e.g. refetch or reset the boundary). */
  retry?: { label: string; onRetry: () => void };
  /** Plain <a> on purpose: it must work even if the router itself failed. */
  home?: { label: string; href: string };
  headingLevel?: 1 | 2;
  className?: string;
}

/**
 * Friendly error message with recovery actions. Callers pass generic copy only:
 * error details never reach the UI.
 */
export function ErrorState({
  title,
  message,
  retry,
  home,
  headingLevel = 1,
  className,
}: ErrorStateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <Container width="narrow" className={cx(styles.state, className)}>
      <div role="alert" className={styles.text}>
        <Heading className={styles.title} tabIndex={-1}>
          {title}
        </Heading>
        <p>{message}</p>
      </div>
      <div className={styles.actions}>
        {retry && (
          <button type="button" className={styles.primary} onClick={retry.onRetry}>
            {retry.label}
          </button>
        )}
        {home && (
          <a href={withBase(home.href)} className={styles.secondary}>
            {home.label}
          </a>
        )}
      </div>
    </Container>
  );
}
