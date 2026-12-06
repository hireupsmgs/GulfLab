import { ArrowLink } from '@/components/common/ArrowLink/ArrowLink';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import type { HomeContent } from '@/types/content';
import styles from './ServicePanel.module.css';

export interface ServicePanelProps {
  service: HomeContent['services']['items'][number];
  moreLabel: string;
}

/** Tab panel: service photo with a dark gradient, title, description and "Know more ↗". */
export function ServicePanel({ service, moreLabel }: ServicePanelProps) {
  return (
    <div className={styles.panel}>
      <ContentImage image={service.image} fill sizes="(min-width: 64em) 66vw, 100vw" />
      <div className={styles.text}>
        <h3 className={styles.title}>{service.label}</h3>
        <p className={styles.description}>{service.description}</p>
        <ArrowLink href={service.href} tone="onDark">
          {moreLabel}
          {/* Every panel has a "Know more" link; this keeps each one's name unique. */}
          <VisuallyHidden>{`: ${service.label}`}</VisuallyHidden>
        </ArrowLink>
      </div>
    </div>
  );
}
