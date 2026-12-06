import { ArrowLink } from '@/components/common/ArrowLink/ArrowLink';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Container } from '@/components/layout/Container/Container';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import styles from './CommitmentSection.module.css';

export interface CommitmentSectionProps {
  commitment: HomeContent['commitment'];
}

/**
 * "Quality You Can Build On": team photo card with text over a warm gradient on its right
 * (≥1280px); photo above a brown text block on smaller screens. Straddles the white page and
 * the testimonials texture below, as in the design.
 */
export function CommitmentSection({ commitment }: CommitmentSectionProps) {
  return (
    <section aria-labelledby="commitment-title" className={styles.section}>
      <Container>
        <div className={styles.card} data-theme="dark">
          <div className={styles.media}>
            <ContentImage image={commitment.image} fill sizes="(min-width: 80em) 90vw, 100vw" />
          </div>
          <div className={styles.text}>
            <SectionHeading
              id="commitment-title"
              eyebrow={commitment.eyebrow}
              title={commitment.title}
              className={styles.heading}
            />
            {commitment.paragraphs.map((paragraph) => (
              <p key={paragraph} className={styles.paragraph}>
                {paragraph}
              </p>
            ))}
            <ArrowLink href={commitment.link.href} tone="onDark" className={styles.link}>
              {commitment.link.label}
            </ArrowLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
