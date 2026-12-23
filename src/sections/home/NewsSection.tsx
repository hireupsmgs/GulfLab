import { Carousel } from '@/components/common/Carousel/Carousel';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from '@/components/layout/Container/Container';
import { LOCALE_FORMAT } from '@/config/constants';
import { useLocale } from '@/i18n/LocaleContext';
import type { CommonContent, HomeContent } from '@/types/content';
import { fillTemplate } from '@/utils/fillTemplate';
import { formatDate } from '@/utils/formatDate';
import { NewsCard } from './NewsCard';
import styles from './NewsSection.module.css';

export interface NewsSectionProps {
  news: HomeContent['news'];
  a11y: CommonContent['a11y'];
}

/**
 * News cards overlapping the bottom of the hero. The design shows no visible heading, so a
 * visually hidden <h2> keeps the page's heading outline intact for screen-reader users.
 */
export function NewsSection({ news, a11y }: NewsSectionProps) {
  const dateLocale = LOCALE_FORMAT[useLocale()];
  return (
    <Container className={styles.news}>
      <VisuallyHidden as="h2">{news.label}</VisuallyHidden>
      <Carousel
        label={news.label}
        paginationLabel={a11y.carouselPagination}
        pageLabelTemplate={a11y.carouselPage}
        perView={{ base: 1.1, sm: 2.1, lg: 3, xl: 3 }}
        slides={news.items.map((item) => ({
          id: item.id,
          content: (
            <NewsCard
              tag={news.tag}
              title={item.title}
              meta={fillTemplate(news.metaTemplate, {
                date: formatDate(item.date, dateLocale),
                source: item.source,
              })}
              href={item.href}
              linkLabel={fillTemplate(news.readMoreTemplate, { title: item.title })}
            />
          ),
        }))}
      />
    </Container>
  );
}
