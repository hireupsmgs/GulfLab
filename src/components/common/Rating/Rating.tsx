import { Icon } from '@/components/common/Icon/Icon';
import { cx } from '@/utils/cx';
import styles from './Rating.module.css';

const DEFAULT_MAX = 5;

export interface RatingProps {
  /** Whole stars filled (clamped to 0…max). */
  value: number;
  max?: number;
  /** Accessible text, e.g. "Rated 5 out of 5" (built from content with fillTemplate). */
  label: string;
  className?: string;
}

/** Star rating shown as icons and announced as one phrase; the stars themselves are decorative. */
export function Rating({ value, max = DEFAULT_MAX, label, className }: RatingProps) {
  const filled = Math.min(Math.max(Math.round(value), 0), max);

  return (
    <span role="img" aria-label={label} className={cx(styles.rating, className)}>
      {Array.from({ length: max }, (_, index) => (
        <Icon
          key={index}
          name="star"
          size="md"
          className={index < filled ? styles.filled : styles.empty}
        />
      ))}
    </span>
  );
}
