import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from '@/components/layout/Container/Container';
import styles from './PageSkeleton.module.css';

export interface PageSkeletonProps {
  label: string;
}

/** Shown while a page's code or content loads; announced once via aria-busy + hidden label. */
export function PageSkeleton({ label }: PageSkeletonProps) {
  return (
    <Container className={styles.skeleton}>
      <div aria-busy="true" role="status">
        <VisuallyHidden>{label}</VisuallyHidden>
        <span aria-hidden="true" className={styles.heading} />
        <span aria-hidden="true" className={styles.line} />
        <span aria-hidden="true" className={styles.line} />
        <span aria-hidden="true" className={styles.lineShort} />
      </div>
    </Container>
  );
}
