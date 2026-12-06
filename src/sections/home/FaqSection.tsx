import { Accordion } from '@/components/common/Accordion/Accordion';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';

export interface FaqSectionProps {
  faq: NonNullable<HomeContent['faq']>;
}

/**
 * "Questions? We Have Answers.": native-disclosure accordion with the first answer open.
 * Only rendered when the content isn't a draft, or in development.
 */
export function FaqSection({ faq }: FaqSectionProps) {
  return (
    <Section labelledBy="faq-title">
      <SectionHeading
        id="faq-title"
        align="center"
        eyebrow={faq.eyebrow}
        title={faq.title}
        description={faq.description}
      />
      <Accordion items={faq.items} defaultOpenId={faq.items[0]?.id} />
    </Section>
  );
}
