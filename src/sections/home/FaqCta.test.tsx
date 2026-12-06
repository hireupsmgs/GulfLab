import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { HomeContent } from '@/types/content';
import { CtaSection } from './CtaSection';
import { FaqSection } from './FaqSection';

const faq: NonNullable<HomeContent['faq']> = {
  status: 'published',
  eyebrow: 'FAQs',
  title: 'Questions? We Have Answers.',
  description: 'Explore our FAQs.',
  items: [
    { id: 'a', question: 'What do you test?', answer: 'Soil, rock and materials.' },
    { id: 'b', question: 'Where are you based?', answer: 'Salwa Industrial Area, Doha.' },
  ],
};

const cta: HomeContent['cta'] = {
  title: "Let's Build with Confidence",
  description: 'Connect with Gulf Laboratories.',
  link: { label: 'Contact with us', href: '/contact' },
};

describe('FaqSection', () => {
  it('is a region named by its heading with the first answer open', () => {
    const { container } = renderWithProviders(<FaqSection faq={faq} />);

    expect(screen.getByRole('region', { name: faq.title })).toBeInTheDocument();
    const details = container.querySelectorAll('details');
    expect(details).toHaveLength(2);
    expect(details[0]).toHaveAttribute('open');
    expect(details[1]).not.toHaveAttribute('open');
  });
});

describe('CtaSection', () => {
  it('is a region with its h2, text and a contact link styled as the primary button', () => {
    renderWithProviders(<CtaSection cta={cta} />);

    const region = screen.getByRole('region', { name: cta.title });
    expect(within(region).getByRole('heading', { level: 2 })).toHaveTextContent(cta.title);
    expect(within(region).getByText('Connect with Gulf Laboratories.')).toBeInTheDocument();
    const link = within(region).getByRole('link', { name: 'Contact with us' });
    expect(link).toHaveAttribute('href', '/contact');
    expect(link).toHaveClass('button', 'primary');
  });
});
