import { Card } from '@/components/common/Card/Card';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Tag } from '@/components/common/Tag/Tag';
import { cx } from '@/utils/cx';
import styles from './NewsCard.module.css';

export interface NewsCardProps {
  tag: string;
  title: string;
  /** Already formatted, e.g. "April 30, 2026 | Company: Mannai Corporation". */
  meta: string;
  href: string;
  /** Accessible name of the arrow link, e.g. "Read more: <title>". */
  linkLabel: string;
}

/** News item: tag, headline, date/source line and the outlined arrow button. */
export function NewsCard({ tag, title, meta, href, linkLabel }: NewsCardProps) {
  return (
    <Card as="article" className={cx('card-lift', styles.card)}>
      <Tag className={styles.tag}>{tag}</Tag>
      <h3 className={styles.title}>{title}</h3>
      <div className={styles.footer}>
        <p className={styles.meta}>{meta}</p>
        <SmartLink href={href} aria-label={linkLabel} className={styles.link}>
          <Icon name="arrow-forward" size="md" />
        </SmartLink>
      </div>
    </Card>
  );
}
