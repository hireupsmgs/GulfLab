import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './Card.module.css';

export interface CardProps {
  children: ReactNode;
  /** Semantic element: 'article' for self-contained items (news, testimonials), else 'div'/'li'. */
  as?: 'article' | 'div' | 'li' | 'figure';
  /** 'md' ≈ news cards (16–24px), 'lg' ≈ testimonial cards (24–32px). */
  padding?: 'md' | 'lg';
  className?: string;
}

/** White rounded surface with the design's soft shadow; the base for news and testimonial cards. */
export function Card({ children, as: Tag = 'div', padding = 'md', className }: CardProps) {
  return <Tag className={cx(styles.card, styles[padding], className)}>{children}</Tag>;
}
