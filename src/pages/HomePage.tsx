import { PageMeta } from '@/components/common/PageMeta/PageMeta';
import { Section } from '@/components/layout/Section/Section';
import { useContent, useContentNamespace } from '@/hooks/useContent';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AboutSection } from '@/sections/home/AboutSection';
import { AwardsSection } from '@/sections/home/AwardsSection';
import { CommitmentSection } from '@/sections/home/CommitmentSection';
import { CtaSection } from '@/sections/home/CtaSection';
import { FaqSection } from '@/sections/home/FaqSection';
import { FeatureGridSection } from '@/sections/home/FeatureGridSection';
import { HeroSection } from '@/sections/home/HeroSection';
import { NewsSection } from '@/sections/home/NewsSection';
import { ServicesSection } from '@/sections/home/ServicesSection';
import { TestimonialsSection } from '@/sections/home/TestimonialsSection';
import { cx } from '@/utils/cx';
import { PageError, PageLoading } from './PageStates';
import styles from './HomePage.module.css';

/** Home page: sections in design order, all text and images from the `home` content namespace. */
export function HomePage() {
  const page = usePageMeta('home');
  const home = useContentNamespace('home');
  const a11y = useContent('common.a11y');

  if (page.isPending || home.isPending || a11y.isPending) return <PageLoading />;
  if (page.isError || !page.meta || !home.data || !a11y.data) {
    return (
      <PageError
        onRetry={() => {
          page.refetch();
          void home.refetch();
          void a11y.refetch();
        }}
      />
    );
  }

  const content = home.data;

  return (
    <>
      <PageMeta meta={page.meta} isHome />
      {/* Hero and news, with the cards overlapping the bottom of the hero photo. */}
      <Section spacing="none" contained={false} className={cx(styles.top, styles.guides)}>
        <HeroSection hero={content.hero} />
        <NewsSection news={content.news} a11y={a11y.data} />
      </Section>
      {/* Below the fold: rendering is deferred until the visitor scrolls near (see .deferred). */}
      <div className={cx(styles.deferred, styles.guides)}>
        <AboutSection about={content.about} />
        <ServicesSection services={content.services} />
      </div>
      <div className={styles.deferred}>
        <FeatureGridSection
          id="values"
          content={content.values}
          variant="mission"
          columns={3}
          letter={{ char: 'L', from: '#efe0b0', to: '#6d6767', opacity: 0.1, side: 'start' }}
        />
      </div>
      <div className={cx(styles.deferred, styles.guides)}>
        <FeatureGridSection
          id="why-choose"
          content={content.whyChoose}
          columns={4}
          boxed
          letter={{ char: 'F', from: '#f2d270', to: '#a1b6ff', opacity: 0.2, side: 'end' }}
        />
      </div>
      {/* Commitment card straddles white and the grey band; the awards sit on that band. */}
      <Section variant="greyTopo" spacing="none" contained={false} className={styles.deferred}>
        <CommitmentSection commitment={content.commitment} />
        {content.awards && <AwardsSection awards={content.awards} a11y={a11y.data} />}
      </Section>
      {/* null in production while the testimonials are still placeholder copy */}
      {content.testimonials && (
        <div className={styles.deferred}>
          <TestimonialsSection testimonials={content.testimonials} a11y={a11y.data} />
        </div>
      )}
      {/* null in production while the FAQs are still placeholder copy */}
      {content.faq && (
        <div className={cx(styles.deferred, styles.guides)}>
          <FaqSection faq={content.faq} />
        </div>
      )}
      {/* Not deferred: the card overlaps the footer, and deferred blocks clip their overflow. */}
      <CtaSection cta={content.cta} />
    </>
  );
}
