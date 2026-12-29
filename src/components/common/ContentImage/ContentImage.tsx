import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { withBase } from '@/config/basePath';
import type { ImageContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './ContentImage.module.css';

export interface ContentImageProps {
  image: ImageContent;
  /** Rendered width hint for srcset selection. Defaults to the image's fixed display width. */
  sizes?: string;
  /** Above-the-fold images (logo, hero): load immediately with high priority. */
  priority?: boolean;
  /** Cover the positioned parent (backgrounds, photo cards) instead of using intrinsic size. */
  fill?: boolean;
  className?: string;
}

type Status = 'loading' | 'loaded' | 'error';

function toSrcSet(image: ImageContent): string | undefined {
  return image.srcSet?.map(({ src, width }) => `${withBase(src)} ${String(width)}w`).join(', ');
}

function ContentImageInner({
  image,
  sizes,
  priority = false,
  fill = false,
  className,
}: ContentImageProps) {
  const [status, setStatus] = useState<Status>('loading');
  const imgRef = useRef<HTMLImageElement>(null);

  // A cached image can finish before React attaches onLoad; sync with its real state.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
  }, []);

  const frameStyle: CSSProperties | undefined = fill
    ? undefined
    : {
        aspectRatio: `${String(image.width)} / ${String(image.height)}`,
        maxInlineSize: `${String(image.width)}px`,
      };

  return (
    <span
      className={cx(styles.frame, styles[status], fill && styles.fill, className)}
      style={frameStyle}
    >
      {status === 'error' ? (
        // Keep the meaning of a failed informative image; decorative ones stay silent.
        image.alt && <span role="img" aria-label={image.alt} className={styles.fallback} />
      ) : (
        <img
          ref={imgRef}
          className={styles.image}
          src={withBase(image.src)}
          srcSet={toSrcSet(image)}
          sizes={image.srcSet ? (sizes ?? `${String(image.width)}px`) : undefined}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => {
            setStatus('loaded');
          }}
          onError={() => {
            setStatus('error');
          }}
        />
      )}
    </span>
  );
}

/**
 * Responsive, layout-stable image from validated content. Shows a placeholder while loading
 * and keeps the same footprint if the file is missing or fails.
 */
export function ContentImage(props: ContentImageProps) {
  // Remount when the source changes so loading state never carries over between images.
  return <ContentImageInner key={props.image.src} {...props} />;
}
