import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { HomeContent } from '@/types/content';
import { AboutSection } from './AboutSection';
import { ServicesSection } from './ServicesSection';

const photo = { src: '/images/photo.webp', alt: 'Technician in the lab', width: 882, height: 937 };

const about: HomeContent['about'] = {
  eyebrow: 'About Gulf Labs',
  title: 'Your Trusted Partner in Testing and Engineering',
  paragraphs: ['First paragraph.', 'Second paragraph.'],
  link: { label: 'Know more about Gulf Labs', href: '/who-we-are' },
  image: photo,
};

const services: HomeContent['services'] = {
  eyebrow: 'Our Core Services',
  title: 'Specialized Services. Proven Excellence.',
  description: 'Delivering precision.',
  tabsLabel: 'Our core services',
  moreTemplate: 'Learn more {label}',
  items: [
    {
      id: 'gi',
      label: 'Ground investigation',
      description: 'Soil conditions.',
      href: '/ground-investigation',
      image: photo,
    },
    {
      id: 'lab',
      label: 'Laboratory testing',
      description: 'Materials testing.',
      href: '/laboratory-testing',
      image: photo,
      reviewPending: true,
    },
  ],
};

describe('AboutSection', () => {
  it('is a region named by its h2, with both paragraphs, the photo and the link', () => {
    renderWithProviders(<AboutSection about={about} />);

    const region = screen.getByRole('region', { name: about.title });
    expect(within(region).getByRole('heading', { level: 2 })).toHaveTextContent(about.title);
    expect(within(region).getByText('First paragraph.')).toBeInTheDocument();
    expect(within(region).getByText('Second paragraph.')).toBeInTheDocument();
    expect(within(region).getByRole('img', { name: 'Technician in the lab' })).toBeInTheDocument();
    expect(within(region).getByRole('link', { name: 'Know more about Gulf Labs' })).toHaveAttribute(
      'href',
      '/who-we-are',
    );
  });
});

describe('ServicesSection', () => {
  it('renders a named tab per service and the first panel', () => {
    renderWithProviders(<ServicesSection services={services} />);

    expect(screen.getByRole('region', { name: services.title })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Our core services' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    const panel = screen.getByRole('tabpanel', { name: 'Ground investigation' });
    expect(
      within(panel).getByRole('heading', { level: 3, name: 'Ground investigation' }),
    ).toBeInTheDocument();
  });

  it('gives each "Learn more" link a unique accessible name', async () => {
    renderWithProviders(<ServicesSection services={services} />);

    expect(screen.getByRole('link', { name: /Learn more Ground investigation/ })).toHaveAttribute(
      'href',
      '/ground-investigation',
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Laboratory testing' }));
    expect(screen.getByRole('link', { name: /Learn more Laboratory testing/ })).toHaveAttribute(
      'href',
      '/laboratory-testing',
    );
  });
});
