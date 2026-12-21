import { useState } from 'react';
import { Accordion } from '@/components/common/Accordion/Accordion';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import styles from './FaqSection.module.css';

export interface FaqSectionProps {
  faq: NonNullable<HomeContent['faq']>;
}

const ALL = 'all';

/**
 * "Questions? We Have Answers.": category filter buttons (All, Corporate, …) above a native
 * disclosure accordion, first answer open. Only rendered when the content isn't a draft, or in
 * development.
 */
export function FaqSection({ faq }: FaqSectionProps) {
  const [category, setCategory] = useState(ALL);
  const items = category === ALL ? faq.items : faq.items.filter((i) => i.category === category);
  const filters = [{ id: ALL, label: faq.allLabel }, ...faq.categories];

  return (
    <Section labelledBy="faq-title">
      <SectionHeading
        id="faq-title"
        align="center"
        eyebrow={faq.eyebrow}
        title={faq.title}
        description={faq.description}
      />
      <div role="group" aria-label={faq.filterLabel} className={styles.filters}>
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={styles.chip}
            aria-pressed={filter.id === category}
            onClick={() => {
              setCategory(filter.id);
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {/* Re-mounted per filter so the first visible question opens. */}
      <Accordion key={category} items={items} defaultOpenId={items[0]?.id} />
    </Section>
  );
}
