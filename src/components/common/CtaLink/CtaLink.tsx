import type { ReactNode } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { cx } from '@/utils/cx';
import styles from './CtaLink.module.css';

export interface CtaLinkProps {
  href: string;
  children: ReactNode;
  /**
   * solid = yellow button (About, CTA); outline = 1px blue outline (View All);
   * text = bold yellow link with an underline (service panel, Commitment).
   */
  variant?: 'solid' | 'outline' | 'text';
  /** lg = 60px tall at 1920, md = 52px. */
  size?: 'md' | 'lg';
  className?: string;
}

/** The redesign's call-to-action link: label then a → arrow that nudges right on hover. */
export function CtaLink({
  href,
  children,
  variant = 'solid',
  size = 'lg',
  className,
}: CtaLinkProps) {
  return (
    <SmartLink href={href} className={cx(styles.link, styles[variant], styles[size], className)}>
      {variant === 'text' ? (
        <LinkLabel className={styles.label}>{children}</LinkLabel>
      ) : (
        <span>{children}</span>
      )}
      <Icon name="arrow-forward" size="md" className={styles.arrow} />
    </SmartLink>
  );
}
