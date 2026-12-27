import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './Container.module.css';

export interface ContainerProps {
  children: ReactNode;
  as?: 'div' | 'header' | 'footer' | 'nav' | 'main' | 'article';
  /** 'content' = 1720px max (default); 'narrow' = 960px for long-form text. */
  width?: 'content' | 'narrow';
  className?: string;
  /** Takes part in the shared-element transition (src/styles/motion.css). */
  'data-morph'?: string;
}

/** Centres content with fluid gutters and safe-area insets. */
export function Container({
  children,
  as: Tag = 'div',
  width = 'content',
  className,
  'data-morph': morph,
}: ContainerProps) {
  return (
    <Tag className={cx(styles.container, styles[width], className)} data-morph={morph}>
      {children}
    </Tag>
  );
}
