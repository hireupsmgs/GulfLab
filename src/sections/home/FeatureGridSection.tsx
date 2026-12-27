import { DecoLetter } from '@/components/common/DecoLetter/DecoLetter';
import { FeatureItem } from '@/components/common/FeatureItem/FeatureItem';
import { Section } from '@/components/layout/Section/Section';
import type { SectionVariant } from '@/components/layout/Section/sectionVariants';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import { useReveal } from '@/hooks/useReveal';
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
  /** Icons in grey boxes ("Why choose"); see FeatureItem's `boxed`. */
  boxed?: boolean;
  /** The big faded letter behind the section ("L" for values, "F" for why choose). */
  letter?: { char: string; from: string; to: string; opacity: number; side: 'start' | 'end' };
}

/** Centred heading + grid of icon features: "Our Mission, Vision & Values" and "Why Choose…". */
export function FeatureGridSection({
  id,
  content,
  variant = 'plain',
  columns = 3,
  boxed = false,
  letter,
}: FeatureGridSectionProps) {
  const gridRef = useReveal<HTMLUListElement>();
  const titleId = `${id}-title`;
  return (
    <Section variant={variant} labelledBy={titleId} className={styles.section}>
      {letter && (
        <DecoLetter
          letter={letter.char}
          from={letter.from}
          to={letter.to}
          opacity={letter.opacity}
          className={letter.side === 'start' ? styles.letterStart : styles.letterEnd}
        />
      )}
      <SectionHeading
        id={titleId}
        align="center"
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
      />
      <ul ref={gridRef} className={cx(styles.grid, columns === 4 ? styles.four : styles.three)}>
        {content.items.map((item) => (
          <FeatureItem
            key={item.id}
            as="li"
            icon={item.icon}
            title={item.title}
            description={item.description}
            boxed={boxed}
          />
        ))}
      </ul>
    </Section>
  );
}
