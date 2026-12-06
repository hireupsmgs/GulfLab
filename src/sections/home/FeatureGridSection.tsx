import { FeatureItem } from '@/components/common/FeatureItem/FeatureItem';
import { Section } from '@/components/layout/Section/Section';
import type { SectionVariant } from '@/components/layout/Section/sectionVariants';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './FeatureGridSection.module.css';

export interface FeatureGridSectionProps {
  /** Unique within the page; used for the heading id that names the region. */
  id: string;
  content: HomeContent['values'];
  variant?: SectionVariant;
  /** 3 columns (Mission/Vision/Values) or 4 (Why choose) on wide screens. */
  columns?: 3 | 4;
  /** Yellow dot behind each icon, when it isn't part of the exported icon. */
  accent?: boolean;
}

/** Centred heading + grid of icon features: "Our Mission, Vision & Values" and "Why Choose…". */
export function FeatureGridSection({
  id,
  content,
  variant = 'plain',
  columns = 3,
  accent = false,
}: FeatureGridSectionProps) {
  const titleId = `${id}-title`;
  return (
    <Section variant={variant} labelledBy={titleId}>
      <SectionHeading
        id={titleId}
        align="center"
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
      />
      <ul className={cx(styles.grid, columns === 4 ? styles.four : styles.three)}>
        {content.items.map((item) => (
          <FeatureItem
            key={item.id}
            as="li"
            icon={item.icon}
            title={item.title}
            description={item.description}
            accent={accent}
          />
        ))}
      </ul>
    </Section>
  );
}
