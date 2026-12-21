import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Container } from '@/components/layout/Container/Container';
import type { HomeContent } from '@/types/content';
import styles from './HeroSection.module.css';

export interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Full-width photo the glass header floats over: "GULF Laboratories" (the page's <h1>), the
 * outlined tagline joined to the title by the dotted line, the intro and Contact us. The photo
 * and the decorations are presentational (alt "" / aria-hidden).
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section aria-labelledby="hero-title" className={styles.hero} data-theme="dark">
      <ContentImage image={hero.image} fill priority sizes="100vw" className={styles.photo} />
      <span className={styles.grid} aria-hidden="true" />
      <Container className={styles.content}>
        <h1 id="hero-title" className={styles.title}>
          <span className={styles.titleLead}>{hero.titleLead}</span>{' '}
          <span className={styles.titleAccent}>{hero.titleAccent}</span>
        </h1>
        <div className={styles.taglineRow}>
          <p className={styles.tagline}>
            <span className={styles.taglineText}>{hero.tagline}</span>
          </p>
          <img
            src="/images/gl-hero-dotted.svg"
            alt=""
            width={369}
            height={94}
            className={styles.dotted}
            decoding="async"
          />
        </div>
        <p className={styles.intro}>{hero.intro}</p>
        <SmartLink href={hero.cta.href} className={styles.cta}>
          {hero.cta.label}
          <Icon name="arrow-forward" size="md" className={styles.ctaArrow} />
        </SmartLink>
      </Container>
      <span className={styles.glow} aria-hidden="true">
        <img src="/images/gl-hero-glow-120.webp" alt="" width={120} height={120} decoding="async" />
      </span>
    </section>
  );
}
