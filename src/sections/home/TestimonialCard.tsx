import { Card } from '@/components/common/Card/Card';
import { PersonBadge } from '@/components/common/PersonBadge/PersonBadge';
import { Rating } from '@/components/common/Rating/Rating';
import type { HomeContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './TestimonialCard.module.css';

export interface TestimonialCardProps {
  testimonial: NonNullable<HomeContent['testimonials']>['items'][number];
  /** Already filled, e.g. "Rated 5 out of 5". */
  ratingLabel: string;
}

/** Client quote as a <figure>: stars, short title, the quote, then who said it. */
export function TestimonialCard({ testimonial, ratingLabel }: TestimonialCardProps) {
  return (
    <Card as="figure" padding="lg" className={cx('card-lift', styles.card)}>
      <Rating value={testimonial.rating} label={ratingLabel} />
      <div className={styles.body}>
        <h3 className={styles.heading}>{testimonial.heading}</h3>
        <blockquote className={styles.quote}>
          <p>{testimonial.quote}</p>
        </blockquote>
      </div>
      <PersonBadge
        as="figcaption"
        avatar={testimonial.avatar}
        name={testimonial.name}
        subtitle={testimonial.subtitle}
        className={styles.person}
      />
    </Card>
  );
}
