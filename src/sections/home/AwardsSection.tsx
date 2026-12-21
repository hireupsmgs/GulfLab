import { Carousel } from '@/components/common/Carousel/Carousel';
import { CtaLink } from '@/components/common/CtaLink/CtaLink';
import { DecoLetter } from '@/components/common/DecoLetter/DecoLetter';
import { Container } from '@/components/layout/Container/Container';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import { env } from '@/config/env';
import type { CommonContent, HomeContent } from '@/types/content';
import { fillTemplate } from '@/utils/fillTemplate';
import { formatDate } from '@/utils/formatDate';
import { AwardCard } from './AwardCard';
import styles from './AwardsSection.module.css';

export interface AwardsSectionProps {
  awards: NonNullable<HomeContent['awards']>;
  a11y: CommonContent['a11y'];
}

/**
 * "Awards & Recognition": heading with "View all" on the right, then a carousel of award cards
 * (two and a bit visible at 1920, the next one peeking in). Sits on the grey band.
 */
export function AwardsSection({ awards, a11y }: AwardsSectionProps) {
  return (
    <section aria-labelledby="awards-title" className={styles.section}>
      <DecoLetter letter="A" from="#efe0b0" to="#6d6767" opacity={0.18} className={styles.letter} />
      <Container>
        <div className={styles.head}>
          <SectionHeading
            id="awards-title"
            eyebrow={awards.eyebrow}
            title={awards.title}
            description={awards.description}
            className={styles.heading}
          />
          <CtaLink
            href={awards.viewAll.href}
            variant="outline"
            size="md"
            className={styles.viewAll}
          >
            {awards.viewAll.label}
          </CtaLink>
        </div>
        <Carousel
          label={awards.carouselLabel}
          paginationLabel={a11y.carouselPagination}
          pageLabelTemplate={a11y.carouselPage}
          perView={{ base: 1.1, sm: 1.6, lg: 2.25, xl: 2.25 }}
          className={styles.carousel}
          slides={awards.items.map((item) => ({
            id: item.id,
            content: (
              <AwardCard
                tag={awards.tag}
                title={item.title}
                meta={fillTemplate(awards.metaTemplate, {
                  date: formatDate(item.date, env.defaultLocale),
                  source: item.source,
                })}
                description={item.description}
                href={item.href}
                image={item.image}
                likeLabel={fillTemplate(awards.likeLabel, { title: item.title })}
                shareLabel={fillTemplate(awards.shareLabel, { title: item.title })}
                copiedLabel={awards.copiedLabel}
              />
            ),
          }))}
        />
      </Container>
    </section>
  );
}
