import { Icon } from '@/components/common/Icon/Icon';
import { PAGE_TOP_ID } from '@/config/constants';
import { cx } from '@/utils/cx';
import styles from './BackToTop.module.css';

export interface BackToTopProps {
  label: string;
  className?: string;
}

/**
 * Plain link to the page-top anchor (the skip link): browsers scroll there and move focus to
 * it natively, with no JavaScript. Smooth scrolling comes from global CSS (reduced-motion aware).
 */
export function BackToTop({ label, className }: BackToTopProps) {
  return (
    <a href={`#${PAGE_TOP_ID}`} className={cx(styles.link, className)}>
      <span className={styles.square}>
        <Icon name="chevron-down" size="md" className={styles.chevron} />
      </span>
      <span className={styles.label}>{label}</span>
    </a>
  );
}
