import { PageMeta } from '@/components/common/PageMeta/PageMeta';
import { Section } from '@/components/layout/Section/Section';
import { useContent, useContentNamespace } from '@/hooks/useContent';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AboutSection } from '@/sections/home/AboutSection';
import { CommitmentSection } from '@/sections/home/CommitmentSection';
import { CtaSection } from '@/sections/home/CtaSection';
import { FaqSection } from '@/sections/home/FaqSection';
import { FeatureGridSection } from '@/sections/home/FeatureGridSection';
import { HeroSection } from '@/sections/home/HeroSection';
import { NewsSection } from '@/sections/home/NewsSection';
import { ServicesSection } from '@/sections/home/ServicesSection';
import { TestimonialsSection } from '@/sections/home/TestimonialsSection';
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
      {/* Hero and news share the cream topographic band, with the cards overlapping the hero. */}
      <Section variant="cream" spacing="none" contained={false} className={styles.top}>
        <HeroSection hero={content.hero} />
        <NewsSection news={content.news} a11y={a11y.data} />
      </Section>
      {/* Below the fold: rendering is deferred until the visitor scrolls near (see .deferred). */}
      <div className={styles.deferred}>
        <AboutSection about={content.about} />
        <ServicesSection services={content.services} />
        <FeatureGridSection id="values" content={content.values} variant="brand" columns={3} />
        {/* The design's yellow dots sit beside these icons (separate layers), hence `accent`. */}
        <FeatureGridSection id="why-choose" content={content.whyChoose} columns={4} accent />
      </div>
      {/* Commitment card straddles white and the testimonials texture, as in the design. */}
      <Section variant="testimonials" spacing="none" contained={false} className={styles.deferred}>
        <CommitmentSection commitment={content.commitment} />
        {/* null in production while the testimonials are still placeholder copy */}
        {content.testimonials && (
          <TestimonialsSection testimonials={content.testimonials} a11y={a11y.data} />
        )}
      </Section>
      {/* null in production while the FAQs are still placeholder copy */}
      {content.faq && (
        <div className={styles.deferred}>
          <FaqSection faq={content.faq} />
        </div>
      )}
      {/* Not deferred: the card overlaps the footer, and deferred blocks clip their overflow. */}
      <CtaSection cta={content.cta} />
    </>
  );
}
