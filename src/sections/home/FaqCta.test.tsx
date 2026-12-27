import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  allLabel: 'All',
  filterLabel: 'Filter questions by category',
  categories: [
    { id: 'services', label: 'Services' },
    { id: 'company', label: 'Company' },
  ],
  items: [
    { id: 'a', category: 'services', question: 'What do you test?', answer: 'Soil, rock.' },
    { id: 'b', category: 'company', question: 'Where are you based?', answer: 'Doha.' },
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

  it('filters the questions by category with pressed toggle buttons', async () => {
    const user = userEvent.setup();
    renderWithProviders(<FaqSection faq={faq} />);
    const group = screen.getByRole('group', { name: 'Filter questions by category' });

    expect(within(group).getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(within(group).getByRole('button', { name: 'Company' }));
    expect(within(group).getByRole('button', { name: 'Company' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Where are you based?')).toBeInTheDocument();
    expect(screen.queryByText('What do you test?')).not.toBeInTheDocument();
  });
});

describe('CtaSection', () => {
  it('is a region with its h2, text and the contact link', () => {
    renderWithProviders(<CtaSection cta={cta} />);

    const region = screen.getByRole('region', { name: cta.title });
    expect(within(region).getByRole('heading', { level: 2 })).toHaveTextContent(cta.title);
    expect(within(region).getByText('Connect with Gulf Laboratories.')).toBeInTheDocument();
    const link = within(region).getByRole('link', { name: 'Contact with us' });
    expect(link).toHaveAttribute('href', '/?panel=contact');
  });
});
