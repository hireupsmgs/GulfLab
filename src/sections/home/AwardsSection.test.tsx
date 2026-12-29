import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withBase } from '@/config/basePath';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { CommonContent, HomeContent } from '@/types/content';
import { AwardsSection } from './AwardsSection';

const awards: NonNullable<HomeContent['awards']> = {
  status: 'published',
  eyebrow: 'Insights',
  title: 'Awards & Recognition',
  description: 'Celebrating excellence.',
  viewAll: { label: 'View all', href: '/news' },
  tag: 'Awards',
  metaTemplate: '{date} | Company: {source}',
  carouselLabel: 'Awards and recognition',
  likeLabel: 'Like: {title}',
  shareLabel: 'Share: {title}',
  copiedLabel: 'Link copied',
  items: [
    {
      id: 'a',
      title: 'Safety award',
      date: '2026-04-30',
      source: 'Gulf Labs',
      description: 'Recognised for safety.',
      href: '/news',
      image: { src: '/images/cert.webp', alt: 'Certificate', width: 524, height: 415 },
    },
  ],
};

const a11y = {
  carouselPagination: 'Choose page',
  carouselPage: 'Go to page {page} of {total}',
} as CommonContent['a11y'];

describe('AwardsSection', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is a region named by its heading, with View all and a titled card link', () => {
    renderWithProviders(<AwardsSection awards={awards} a11y={a11y} />);
    const region = screen.getByRole('region', { name: 'Awards & Recognition' });

    expect(within(region).getByRole('link', { name: 'View all' })).toHaveAttribute('href', '/news');
    expect(within(region).getByRole('heading', { level: 3, name: 'Safety award' })).toBeVisible();
    expect(within(region).getByText(/Company: Gulf Labs/)).toBeInTheDocument();
  });

  it('toggles Like and copies the link when the device has no share sheet', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    // jsdom has no navigator.share (like most desktop browsers): the link is copied instead.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderWithProviders(<AwardsSection awards={awards} a11y={a11y} />);

    const like = screen.getByRole('button', { name: 'Like: Safety award' });
    expect(like).toHaveAttribute('aria-pressed', 'false');
    await user.click(like);
    expect(like).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Share: Safety award' }));
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}${withBase('/news')}`);
    expect(await screen.findByRole('status')).toHaveTextContent('Link copied');
  });
});
