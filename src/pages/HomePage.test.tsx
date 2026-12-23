import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';

const LAZY = { timeout: 6_000 };

async function renderHome() {
  render(
    <AppProviders>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />
    </AppProviders>,
  );
  await screen.findByRole('region', { name: "Let's Build with Confidence" }, LAZY);
}

// Longer than LAZY: a cold import can pass the default 5s when the whole suite runs at once.
describe('HomePage', { timeout: 15_000 }, () => {
  it('renders every section in design order', async () => {
    await renderHome();

    const regionNames = screen
      .getAllByRole('region')
      .map((region) => region.getAttribute('aria-label') ?? region.getAttribute('aria-labelledby'));
    expect(regionNames).toEqual([
      'hero-title',
      'Latest news',
      'about-title',
      'services-title',
      'values-title',
      'why-choose-title',
      'commitment-title',
      'awards-title',
      'Awards and recognition',
      'testimonials-title', // draft: present in development (tests), removed in production
      'Client feedback',
      'faq-title', // draft: present in development (tests), removed in production
      'cta-title',
    ]);
  });

  it('has one h1 and a heading outline that never skips a level', async () => {
    await renderHome();
    const main = document.getElementById('main');
    if (!main) throw new Error('main landmark missing');

    const levels = [...main.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) =>
      Number(h.tagName.slice(1)),
    );
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    levels.forEach((level, index) => {
      const previous = levels[index - 1] ?? 1;
      expect(
        level - previous,
        `heading ${String(index)} jumps from h${String(previous)}`,
      ).toBeLessThanOrEqual(1);
    });
  });
});
