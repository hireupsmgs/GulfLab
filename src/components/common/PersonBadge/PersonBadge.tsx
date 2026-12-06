import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import type { ImageContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './PersonBadge.module.css';

export interface PersonBadgeProps {
  /** Round photo; use alt "" when the name next to it already identifies the person. */
  avatar: ImageContent;
  name: string;
  /** Job title or relationship, e.g. "Client 04". (Not `role`, which means an ARIA role.) */
  subtitle: string;
  /** 'figcaption' when used to credit a quote inside a <figure>. */
  as?: 'div' | 'figcaption';
  className?: string;
}

/** Avatar + name + subtitle, as in the testimonial card footer. */
export function PersonBadge({
  avatar,
  name,
  subtitle,
  as: Tag = 'div',
  className,
}: PersonBadgeProps) {
  return (
    <Tag className={cx(styles.badge, className)}>
      <ContentImage image={avatar} className={styles.avatar} />
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </span>
    </Tag>
  );
}
