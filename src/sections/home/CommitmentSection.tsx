import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { CtaLink } from '@/components/common/CtaLink/CtaLink';
import { DecoLetter } from '@/components/common/DecoLetter/DecoLetter';
import { Container } from '@/components/layout/Container/Container';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './CommitmentSection.module.css';

export interface CommitmentSectionProps {
  commitment: HomeContent['commitment'];
}

/**
 * "Quality You Can Build On": team photo (1520×770 at 1920, dark fade on its right) with the
 * text over that fade from 1024px; photo above a dark text block on smaller screens. The card
 * straddles the white page and the grey band below it, as in the design.
 */
export function CommitmentSection({ commitment }: CommitmentSectionProps) {
  return (
    <section aria-labelledby="commitment-title" className={styles.section}>
      <Container>
        <div className={cx('image-zoom', styles.card)} data-theme="dark">
          <ContentImage
            image={commitment.image}
            sizes="(min-width: 64em) 80vw, 100vw"
            className={styles.photo}
          />
          <DecoLetter letter="L" from="#a1b6ff" to="#f2d270" outlined className={styles.letter} />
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
            <CtaLink href={commitment.link.href} variant="text" className={styles.link}>
              {commitment.link.label}
            </CtaLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
