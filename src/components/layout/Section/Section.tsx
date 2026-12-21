import type { ReactNode } from 'react';
import { Container, type ContainerProps } from '@/components/layout/Container/Container';
import { cx } from '@/utils/cx';
import styles from './Section.module.css';
import type { SectionVariant } from './sectionVariants';

/** Variants with dark backgrounds switch text and focus colours via data-theme. */
const DARK_VARIANTS: readonly SectionVariant[] = ['brand', 'dark', 'mission', 'charcoal'];

export interface SectionProps {
  children: ReactNode;
  variant?: SectionVariant;
  spacing?: 'default' | 'compact' | 'none';
  id?: string;
  /** id of the heading that names this region (usually SectionHeading's id). */
  labelledBy?: string;
  /** Wrap children in a Container (default true). Set false for full-bleed layouts. */
  contained?: boolean;
  containerWidth?: ContainerProps['width'];
  className?: string;
}

/** Page section with the design's background treatments and fluid vertical rhythm. */
export function Section({
  children,
  variant = 'plain',
  spacing = 'default',
  id,
  labelledBy,
  contained = true,
  containerWidth,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-theme={DARK_VARIANTS.includes(variant) ? 'dark' : undefined}
      className={cx(styles.section, styles[variant], styles[`spacing-${spacing}`], className)}
    >
      {contained ? <Container width={containerWidth}>{children}</Container> : children}
    </section>
  );
}
