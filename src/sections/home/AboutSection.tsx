import { ArrowLink } from '@/components/common/ArrowLink/ArrowLink';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import styles from './AboutSection.module.css';

export interface AboutSectionProps {
  about: HomeContent['about'];
}

/**
 * "Your Trusted Partner…": large rounded photo with the white text panel cutting into its
 * top-right corner (curved notch) from 1280px; photo above text on smaller screens.
 */
export function AboutSection({ about }: AboutSectionProps) {
  return (
    <Section labelledBy="about-title">
      <div className={styles.layout}>
        <div className={styles.media}>
          <ContentImage image={about.image} fill sizes="(min-width: 80em) 80vw, 100vw" />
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
          <ArrowLink href={about.link.href} className={styles.link}>
            {about.link.label}
          </ArrowLink>
        </div>
      </div>
    </Section>
  );
}
