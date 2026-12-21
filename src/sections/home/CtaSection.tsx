import { CtaLink } from '@/components/common/CtaLink/CtaLink';
import { Container } from '@/components/layout/Container/Container';
import type { HomeContent } from '@/types/content';
import styles from './CtaSection.module.css';

export interface CtaSectionProps {
  cta: HomeContent['cta'];
}

/** "Let's Build with Confidence": dark call-to-action card that overlaps the top of the footer. */
export function CtaSection({ cta }: CtaSectionProps) {
  return (
    <section aria-labelledby="cta-title" className={styles.section}>
      <Container>
        <div className={styles.card} data-theme="dark">
          <div className={styles.text}>
            <h2 id="cta-title" className={styles.title}>
              {cta.title}
            </h2>
            <p className={styles.description}>{cta.description}</p>
          </div>
          <CtaLink href={cta.link.href} size="md" className={styles.button}>
            {cta.link.label}
          </CtaLink>
        </div>
      </Container>
    </section>
  );
}
