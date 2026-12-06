import { Accordion } from '@/components/common/Accordion/Accordion';
import { ArrowLink } from '@/components/common/ArrowLink/ArrowLink';
import { Button, ButtonLink } from '@/components/common/Button/Button';
import { Card } from '@/components/common/Card/Card';
import { Carousel } from '@/components/common/Carousel/Carousel';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { FeatureItem } from '@/components/common/FeatureItem/FeatureItem';
import { PersonBadge } from '@/components/common/PersonBadge/PersonBadge';
import { Rating } from '@/components/common/Rating/Rating';
import { Tabs } from '@/components/common/Tabs/Tabs';
import { Tag } from '@/components/common/Tag/Tag';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import { useContent } from '@/hooks/useContent';
import { fillTemplate } from '@/utils/fillTemplate';
import {
  avatar,
  faqs,
  features,
  pendingIcon,
  services,
  servicePhoto,
  testimonials,
} from './galleryData';
import styles from './GalleryPage.module.css';

/** DEV-ONLY: every reusable component in its variants, for visual and keyboard checks. */
export function GalleryPage() {
  const a11y = useContent('common.a11y').data;
  if (!a11y) return null;

  return (
    <>
      <Section labelledBy="g-buttons">
        <h1 className={styles.pageTitle}>Dev gallery</h1>
        <SectionHeading id="g-buttons" title="Buttons and links" />
        <div className={styles.row}>
          <ButtonLink href="/contact" icon="arrow-outward">
            Contact with us
          </ButtonLink>
          <Button variant="outline">Get direction</Button>
          <Button variant="chip">Accelerate with Gulf Labs</Button>
          <Button variant="chip">Know more about Gulf Labs</Button>
          <ArrowLink href="/who-we-are">Know more about Gulf Labs</ArrowLink>
          <Tag>News</Tag>
        </div>
      </Section>

      <Section variant="brand" labelledBy="g-dark">
        <SectionHeading id="g-dark" align="center" title="On dark backgrounds" />
        <ul className={styles.features}>
          {features.map((f) => (
            <FeatureItem
              key={f.id}
              as="li"
              accent
              icon={pendingIcon}
              title={f.title}
              description={f.text}
            />
          ))}
        </ul>
        <div className={styles.row}>
          <Button variant="outline">Get direction</Button>
          <ArrowLink href="/contact" tone="onDark">
            Contact with our team
          </ArrowLink>
        </div>
      </Section>

      <Section variant="testimonials" labelledBy="g-carousel">
        <SectionHeading id="g-carousel" align="center" title="Carousel, cards, rating, person" />
        <Carousel
          label="Sample testimonials"
          paginationLabel={a11y.carouselPagination}
          pageLabelTemplate={a11y.carouselPage}
          slides={testimonials.map((t) => ({
            id: t.id,
            content: (
              <Card as="figure" padding="lg">
                <Rating value={5} label={fillTemplate(a11y.ratingLabel, { value: 5, max: 5 })} />
                <blockquote>{t.quote}</blockquote>
                <PersonBadge as="figcaption" avatar={avatar} name={t.name} subtitle="Client 04" />
              </Card>
            ),
          }))}
        />
      </Section>

      <Section variant="grey" labelledBy="g-tabs">
        <SectionHeading id="g-tabs" align="center" title="Tabs" />
        <Tabs
          label="Sample services"
          items={services.map((name) => ({
            id: name,
            label: name,
            panel: (
              <div className={styles.panel} data-theme="dark">
                <ContentImage image={servicePhoto} sizes="(min-width: 64em) 60vw, 100vw" />
                <div className={styles.panelText}>
                  <h3>{name}</h3>
                  <ArrowLink href="/ground-investigation" tone="onDark">
                    Know more
                  </ArrowLink>
                </div>
              </div>
            ),
          }))}
        />
      </Section>

      <Section labelledBy="g-faq" containerWidth="content">
        <SectionHeading id="g-faq" align="center" title="Accordion" />
        <Accordion items={faqs} defaultOpenId="faq-1" />
      </Section>
    </>
  );
}
