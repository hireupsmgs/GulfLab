import { useState } from 'react';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { withBase } from '@/config/basePath';
import { localizePath } from '@/config/localePath';
import { useLocale } from '@/i18n/LocaleContext';
import type { ImageContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './AwardCard.module.css';

export interface AwardCardProps {
  tag: string;
  title: string;
  /** Already formatted, e.g. "April 30, 2026 | Company: Gulf Labs". */
  meta: string;
  description: string;
  href: string;
  image: ImageContent;
  likeLabel: string;
  shareLabel: string;
  copiedLabel: string;
}

/**
 * Award card: certificate on a dark panel with the yellow tag over its bottom-left corner, then
 * date/source, title (a link to the full story), text, and the like and share buttons. "Like"
 * is a local toggle (there is no backend for it yet). "Share" opens the device's share sheet,
 * or copies the link where that isn't available.
 */
export function AwardCard({
  tag,
  title,
  meta,
  description,
  href,
  image,
  likeLabel,
  shareLabel,
  copiedLabel,
}: AwardCardProps) {
  const locale = useLocale();
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = new URL(withBase(localizePath(href, locale)), window.location.origin).toString();
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      // Cancelled by the visitor, or the browser refused: nothing to do.
    }
  };

  return (
    <article className={cx('card-lift', styles.card)}>
      <div className={styles.media}>
        <ContentImage image={image} sizes="(min-width: 80em) 524px, 80vw" className={styles.cert} />
        <span className={styles.tag}>{tag}</span>
      </div>
      <p className={styles.meta}>{meta}</p>
      <h3 className={styles.title}>
        <SmartLink href={href} className={cx('link-underline', styles.titleLink)}>
          {title}
        </SmartLink>
      </h3>
      <p className={styles.description}>{description}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.action}
          aria-pressed={liked}
          aria-label={likeLabel}
          onClick={() => {
            setLiked((value) => !value);
          }}
        >
          <Icon name="favorite" size="md" />
        </button>
        <button
          type="button"
          className={styles.action}
          aria-label={shareLabel}
          onClick={() => {
            void share();
          }}
        >
          <Icon name="share" size="md" />
        </button>
        <span role="status" className={styles.status}>
          {copied ? copiedLabel : ''}
        </span>
      </div>
    </article>
  );
}
