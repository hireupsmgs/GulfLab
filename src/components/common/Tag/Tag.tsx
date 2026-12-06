import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './Tag.module.css';

export interface TagProps {
  children: ReactNode;
  className?: string;
}

/** Small category label, e.g. "News" on news cards (white on brand blue, 9.7:1 contrast). */
export function Tag({ children, className }: TagProps) {
  return <span className={cx(styles.tag, className)}>{children}</span>;
}
