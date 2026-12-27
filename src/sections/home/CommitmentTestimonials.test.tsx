import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { CommonContent, HomeContent } from '@/types/content';
import { CommitmentSection } from './CommitmentSection';
import { TestimonialsSection } from './TestimonialsSection';

const commitment: HomeContent['commitment'] = {
  eyebrow: 'Our Commitment',
  title: 'Quality You Can Build On',
  paragraphs: ['We are committed.', 'Our goal.'],
  link: { label: 'Contact with our team', href: '/contact' },
  image: { src: '/images/team.webp', alt: 'Team on site', width: 1720, height: 772 },
};

const avatar = { src: '/images/a.webp', alt: '', width: 72, height: 72 };
const testimonials: NonNullable<HomeContent['testimonials']> = {
  status: 'published',
  eyebrow: 'Client Feedback',
  title: 'What they say after using our Services',
  carouselLabel: 'Client feedback',
  items: [
    {
      id: 't1',
      rating: 5,
      heading: 'Great work',
      quote: 'Accurate and fast.',
      name: 'Ana',
      subtitle: 'Client 04',
      avatar,
    },
    {
      id: 't2',
      rating: 4,
      heading: 'Reliable',
      quote: 'Clear reports.',
      name: 'Omar',
      subtitle: 'Client 05',
      avatar,
    },
  ],
};

const a11y = {
  ratingLabel: 'Rated {value} out of {max}',
  carouselPagination: 'Choose page',
  carouselPage: 'Go to page {page} of {total}',
} as CommonContent['a11y'];

describe('CommitmentSection', () => {
  it('is a dark-themed region with heading, paragraphs, photo and the team link', () => {
    renderWithProviders(<CommitmentSection commitment={commitment} />);

    const region = screen.getByRole('region', { name: 'Quality You Can Build On' });
    expect(within(region).getByText('Our goal.')).toBeInTheDocument();
    expect(within(region).getByRole('img', { name: 'Team on site' })).toBeInTheDocument();
    expect(within(region).getByRole('link', { name: 'Contact with our team' })).toHaveAttribute(
      'href',
      '/?panel=contact',
    );
    expect(region.querySelector('[data-theme="dark"]')).not.toBeNull();
  });
});

describe('TestimonialsSection', () => {
  it('renders each testimonial as a figure with an announced rating, quote and credit', () => {
    renderWithProviders(<TestimonialsSection testimonials={testimonials} a11y={a11y} />);

    expect(screen.getByRole('region', { name: testimonials.title })).toBeInTheDocument();
    const figures = screen.getAllByRole('figure');
    expect(figures).toHaveLength(2);

    const first = figures[0];
    if (!first) throw new Error('missing first testimonial');
    expect(within(first).getByRole('img', { name: 'Rated 5 out of 5' })).toBeInTheDocument();
    expect(
      within(first).getByRole('heading', { level: 3, name: 'Great work' }),
    ).toBeInTheDocument();
    expect(first.querySelector('blockquote')).toHaveTextContent('Accurate and fast.');
    expect(first.querySelector('figcaption')).toHaveTextContent('AnaClient 04');
    expect(screen.getByRole('img', { name: 'Rated 4 out of 5' })).toBeInTheDocument();
  });
});
