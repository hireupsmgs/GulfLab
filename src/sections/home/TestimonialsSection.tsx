import { Carousel } from '@/components/common/Carousel/Carousel';
import { Container } from '@/components/layout/Container/Container';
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
 * "What they say after using our Services": testimonial cards in a carousel. Sits on the
 * shared textured band (no background of its own). Only rendered when the content isn't a
 * draft, or in development.
 */
export function TestimonialsSection({ testimonials, a11y }: TestimonialsSectionProps) {
  return (
    <section aria-labelledby="testimonials-title" className={styles.section}>
      <Container>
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
        />
      </Container>
    </section>
  );
}
