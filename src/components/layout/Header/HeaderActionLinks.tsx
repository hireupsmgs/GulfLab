import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import type { LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './HeaderActionLinks.module.css';

interface ActionLinkProps {
  link: LinkContent;
  /** 'bar' = compact header style; 'menu' = larger, inside the site menu. */
  variant?: 'bar' | 'menu';
  className?: string;
  onClick?: () => void;
}

/** The design's "Customer Login" pill: person icon in a filled blue circle, then the label. */
export function LoginLink({ link, variant = 'bar', className, onClick }: ActionLinkProps) {
  return (
    <SmartLink
      href={link.href}
      className={cx(styles.login, styles[variant], className)}
      onClick={onClick}
    >
      <span className={styles.loginIcon}>
        <Icon name="person" size="md" />
      </span>
      {link.label}
    </SmartLink>
  );
}

/**
 * Download button: a plain link with `download`, so the browser fetches the file instead of the
 * router treating it as a page. In the bar it is icon-only and `link.label` is its accessible name.
 */
export function DownloadLink({ link, variant = 'bar', className, onClick }: ActionLinkProps) {
  return (
    <a
      href={link.href}
      download
      className={cx(styles.download, styles[variant], className)}
      onClick={onClick}
    >
      <span className={styles.downloadIcon}>
        <Icon name="download" size="lg" />
      </span>
      {variant === 'menu' ? link.label : <VisuallyHidden>{link.label}</VisuallyHidden>}
    </a>
  );
}
