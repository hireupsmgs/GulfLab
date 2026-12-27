import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { CtaLink } from '@/components/common/CtaLink/CtaLink';
import { DecoLetter } from '@/components/common/DecoLetter/DecoLetter';
import type { HomeContent } from '@/types/content';
import { fillTemplate } from '@/utils/fillTemplate';
import { cx } from '@/utils/cx';
import styles from './ServicePanel.module.css';

export interface ServicePanelProps {
  service: HomeContent['services']['items'][number];
  /** e.g. "Learn more {label}". */
  moreTemplate: string;
}

/**
 * Tab panel (1178×640 at 1920): service photo under the design's dark gradient and faint guide
 * lines, the big faded "U", then title, description and the yellow "Learn more …" link.
 */
export function ServicePanel({ service, moreTemplate }: ServicePanelProps) {
  return (
    <div className={cx('image-zoom', styles.panel)}>
      <ContentImage image={service.image} fill sizes="(min-width: 64em) 62vw, 100vw" />
      <DecoLetter letter="U" className={styles.letter} />
      <div className={styles.text}>
        <h3 className={styles.title}>{service.label}</h3>
        <p className={styles.description}>{service.description}</p>
        <CtaLink href={service.href} variant="text">
          {fillTemplate(moreTemplate, { label: service.label })}
        </CtaLink>
      </div>
    </div>
  );
}
