import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { CtaLink } from '@/components/common/CtaLink/CtaLink';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import { withBase } from '@/config/basePath';
import type { HomeContent } from '@/types/content';
import styles from './AboutSection.module.css';

export interface AboutSectionProps {
  about: HomeContent['about'];
}

/**
 * "Your Trusted Partner…": the notched lab photo with the translucent arc over its corner, and
 * the text column (eyebrow, title, two paragraphs, yellow button). Side by side from 1024px.
 */
export function AboutSection({ about }: AboutSectionProps) {
  return (
    <Section labelledBy="about-title">
      <div className={styles.layout}>
        <div className={styles.media}>
          <ContentImage
            image={about.image}
            sizes="(min-width: 64em) 45vw, 100vw"
            className={styles.photo}
          />
          <img
            src={withBase('/images/gl-about-arc.svg')}
            alt=""
            width={402}
            height={423}
            className={styles.arc}
            decoding="async"
          />
        </div>
        <div className={styles.panel}>
          <SectionHeading
            id="about-title"
            eyebrow={about.eyebrow}
            title={about.title}
            className={styles.heading}
          />
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          <CtaLink href={about.link.href} className={styles.link}>
            {about.link.label}
          </CtaLink>
        </div>
      </div>
    </Section>
  );
}
