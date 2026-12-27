import { useReveal } from '@/hooks/useReveal';
import { cx } from '@/utils/cx';
import styles from './SectionHeading.module.css';

export interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  level?: 2 | 3;
  align?: 'start' | 'center';
  /** Pass the same id to Section's labelledBy so the region is named by this heading. */
  id?: string;
  /** Usually inherited from a dark Section; 'onDark' forces light colours elsewhere. */
  tone?: 'default' | 'onDark';
  className?: string;
}

/** The repeated eyebrow + title + intro pattern that opens most sections. */
export function SectionHeading({
  title,
  eyebrow,
  description,
  level = 2,
  align = 'start',
  id,
  tone = 'default',
  className,
}: SectionHeadingProps) {
  const ref = useReveal<HTMLDivElement>();
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div
      ref={ref}
      className={cx(styles.heading, styles[align], className)}
      data-theme={tone === 'onDark' ? 'dark' : undefined}
    >
      {eyebrow && <p className={cx('text-eyebrow', styles.eyebrow)}>{eyebrow}</p>}
      {/* Titles keep the design's exact casing (no text-transform). */}
      <Heading id={id}>{title}</Heading>
      {description && <p className={styles.description}>{description}</p>}
    </div>
  );
}
