import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { CommonContent, HomeContent } from '@/types/content';
import { formatDate } from '@/utils/formatDate';
import { HeroSection } from './HeroSection';
import { NewsSection } from './NewsSection';

const hero: HomeContent['hero'] = {
  titleLead: 'Gulf',
  titleAccent: 'Laboratories',
  tagline: 'Precision you can trust',
  intro: 'Testing services across Qatar.',
  cta: { label: 'Contact us', href: '/contact' },
  image: { src: '/images/hero.webp', alt: '', width: 1920, height: 1080 },
};

const news: HomeContent['news'] = {
  label: 'Latest news',
  tag: 'News',
  metaTemplate: '{date} | Company: {source}',
  readMoreTemplate: 'Read more: {title}',
  items: [
    {
      id: 'a',
      title: 'Strong results',
      date: '2026-04-30',
      source: 'Mannai Corporation',
      href: '/news',
    },
    {
      id: 'b',
      title: 'Dividends notice',
      date: '2026-06-14',
      source: 'Mannai Corporation',
      href: '/news',
    },
  ],
};

const a11y = {
  carouselPagination: 'Choose page',
  carouselPage: 'Go to page {page} of {total}',
} as CommonContent['a11y'];

describe('HeroSection', () => {
  it('is a region named by the page’s only h1, with the intro', () => {
    renderWithProviders(<HeroSection hero={hero} />);

    const region = screen.getByRole('region', { name: 'Gulf Laboratories' });
    expect(within(region).getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(within(region).getByText('Testing services across Qatar.')).toBeInTheDocument();
  });

  it('has the tagline and the Contact us link, and no decorative content for screen readers', () => {
    const { container } = renderWithProviders(<HeroSection hero={hero} />);

    expect(screen.getByText('Precision you can trust')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute(
      'href',
      '/?panel=contact',
    );
    // Dotted line and glow are presentational.
    container.querySelectorAll('img').forEach((img) => {
      expect(img).toHaveAttribute('alt', '');
    });
  });
});

describe('NewsSection', () => {
  it('renders a hidden h2, a named carousel and one h3 per news item', () => {
    renderWithProviders(<NewsSection news={news} a11y={a11y} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Latest news' })).toHaveClass(
      'visually-hidden',
    );
    expect(screen.getByRole('region', { name: 'Latest news' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Strong results',
      'Dividends notice',
    ]);
  });

  it('formats the date for the locale and labels each arrow link with its headline', () => {
    renderWithProviders(<NewsSection news={news} a11y={a11y} />);

    expect(
      screen.getByText(`${formatDate('2026-04-30', 'en')} | Company: Mannai Corporation`),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read more: Strong results' })).toHaveAttribute(
      'href',
      '/news',
    );
  });
});

describe('formatDate', () => {
  it('formats ISO dates without time-zone drift', () => {
    expect(formatDate('2026-04-30', 'en')).toBe('April 30, 2026');
    expect(formatDate('2026-01-01', 'en')).toBe('January 1, 2026');
  });
});
