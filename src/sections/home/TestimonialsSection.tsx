import { Carousel } from '@/components/common/Carousel/Carousel';
import { DecoLetter } from '@/components/common/DecoLetter/DecoLetter';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { CommonContent, HomeContent } from '@/types/content';
import { fillTemplate } from '@/utils/fillTemplate';
import { TestimonialCard } from './TestimonialCard';
import styles from './TestimonialsSection.module.css';

const MAX_RATING = 5;

export interface TestimonialsSectionProps {
  testimonials: NonNullable<HomeContent['testimonials']>;
  a11y: CommonContent['a11y'];
}

/**
 * "What they say…": testimonial cards in a carousel on the dark #252525 band, with the faded
 * "B" on the right. Only rendered when the content isn't a draft, or in development.
 */
export function TestimonialsSection({ testimonials, a11y }: TestimonialsSectionProps) {
  return (
    <Section variant="charcoal" labelledBy="testimonials-title" className={styles.section}>
      <DecoLetter letter="B" from="#efe0b0" to="#6d6767" opacity={0.12} className={styles.letter} />
      <SectionHeading
        id="testimonials-title"
        align="center"
        eyebrow={testimonials.eyebrow}
        title={testimonials.title}
        description={testimonials.description}
      />
      <Carousel
        label={testimonials.carouselLabel}
        paginationLabel={a11y.carouselPagination}
        pageLabelTemplate={a11y.carouselPage}
        slides={testimonials.items.map((item) => ({
          id: item.id,
          content: (
            <TestimonialCard
              testimonial={item}
              ratingLabel={fillTemplate(a11y.ratingLabel, {
                value: item.rating,
                max: MAX_RATING,
              })}
            />
          ),
        }))}
        perView={{ base: 1.1, sm: 2.1, lg: 3, xl: 3 }}
      />
    </Section>
  );
}
