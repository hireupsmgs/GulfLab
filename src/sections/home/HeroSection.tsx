import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Container } from '@/components/layout/Container/Container';
import type { HomeContent } from '@/types/content';
import { AiPromptPreview } from './AiPromptPreview';
import styles from './HeroSection.module.css';

export interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Rounded photo card that the sticky header floats over (as in the design), with the page's
 * <h1>, the intro and the AI prompt preview. The photo is decorative (alt "").
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className={styles.card}>
        <ContentImage image={hero.image} fill priority sizes="100vw" className={styles.photo} />
        <Container className={styles.content}>
          <h1 id="hero-title" className={styles.title}>
            {hero.title}
          </h1>
          <p className={styles.intro}>{hero.intro}</p>
          <AiPromptPreview ai={hero.ai} />
        </Container>
      </div>
    </section>
  );
}
