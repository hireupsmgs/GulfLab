import type { ReactNode } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { cx } from '@/utils/cx';
import styles from './ArrowLink.module.css';

export interface ArrowLinkProps {
  href: string;
  children: ReactNode;
  /** 'onLight' = dark underlined text; 'onDark' = yellow text (on photos and dark sections). */
  tone?: 'onLight' | 'onDark';
  className?: string;
}

/** "Know More About Gulf Labs ↗": underlined label followed by the design's yellow arrow circle. */
export function ArrowLink({ href, children, tone = 'onLight', className }: ArrowLinkProps) {
  return (
    <SmartLink href={href} className={cx(styles.link, styles[tone], className)}>
      <LinkLabel className={styles.label}>{children}</LinkLabel>
      <span aria-hidden="true" className={styles.circle}>
        <Icon name="arrow-outward" size="md" />
      </span>
    </SmartLink>
  );
}
