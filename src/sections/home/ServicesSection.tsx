import { Tabs } from '@/components/common/Tabs/Tabs';
import { Section } from '@/components/layout/Section/Section';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import type { HomeContent } from '@/types/content';
import { ServicePanel } from './ServicePanel';

export interface ServicesSectionProps {
  services: HomeContent['services'];
}

/** "Specialized Services. Proven Excellence.": vertical tabs beside a photo panel (grey texture). */
export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <Section variant="grey" labelledBy="services-title">
      <SectionHeading
        id="services-title"
        align="center"
        eyebrow={services.eyebrow}
        title={services.title}
        description={services.description}
      />
      <Tabs
        label={services.tabsLabel}
        items={services.items.map((service) => ({
          id: service.id,
          label: service.label,
          panel: <ServicePanel service={service} moreLabel={services.moreLabel} />,
        }))}
      />
    </Section>
  );
}
