import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import type { ImageContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './FeatureItem.module.css';

export interface FeatureItemProps {
  /** Illustration icon (usually decorative: alt "" since the title names the feature). */
  icon: ImageContent;
  title: string;
  description: string;
  headingLevel?: 3 | 4;
  /** Yellow dot behind the icon's top corner, as in the design (if not baked into the image). */
  accent?: boolean;
  as?: 'div' | 'li';
  className?: string;
}

/**
 * Icon + title + text, centred: Mission/Vision/Values (on blue) and "Why choose Gulf Labs".
 * Colours follow the surrounding theme, so it works on light and dark sections unchanged.
 */
export function FeatureItem({
  icon,
  title,
  description,
  headingLevel = 3,
  accent = false,
  as: Tag = 'div',
  className,
}: FeatureItemProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <Tag className={cx(styles.item, className)}>
      <span className={cx(styles.icon, accent && styles.accent)}>
        <ContentImage image={icon} />
      </span>
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.description}>{description}</p>
    </Tag>
  );
}
