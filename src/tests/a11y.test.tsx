import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';
import { expectNoAxeViolations } from './axe';

/** Lazy pages + content can take a few seconds on a cold first import in the full suite. */
const LAZY = { timeout: 6_000 };

function renderRoute(path: string) {
  render(
    <AppProviders>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </AppProviders>,
  );
}

/**
 * axe-core over whole pages (header, main, footer) and their interactive states. In tests the
 * draft testimonials and FAQ are present, so those sections are covered too.
 */
// Test timeout above LAZY: a cold page import plus a full axe run can pass 5s when the whole suite runs in parallel.
describe('accessibility (axe-core)', { timeout: 15_000 }, () => {
  it('Home page has no violations', async () => {
    renderRoute('/');
    await screen.findByRole('region', { name: "Let's Build with Confidence" }, LAZY);

    await expectNoAxeViolations();
  });

  it('Home page stays clean with another service tab selected and an FAQ opened', async () => {
    renderRoute('/');
    await screen.findByRole('tablist', {}, LAZY);

    await userEvent.click(screen.getByRole('tab', { name: 'Laboratory testing' }));
    const faq = screen.getByRole('region', { name: 'Questions? We Have Answers.' });
    const [, second] = faq.querySelectorAll('summary');
    if (second) await userEvent.click(second);

    await expectNoAxeViolations();
  });

  it('placeholder page has no violations', async () => {
    renderRoute('/drilling');
    await screen.findByRole('heading', { level: 1, name: 'Drilling' }, LAZY);

    await expectNoAxeViolations();
  });

  it('404 page has no violations', async () => {
    renderRoute('/no-such-page');
    await screen.findByRole('heading', { level: 1, name: 'Page not found' }, LAZY);

    await expectNoAxeViolations();
  });

  it('site menu stays clean when open', async () => {
    renderRoute('/drilling');
    // Wait for the page itself: until it loads, the banner belongs to the loading fallback,
    // which is replaced (menu and all) when the page arrives.
    await screen.findByRole('heading', { level: 1, name: 'Drilling' }, LAZY);
    const banner = screen.getByRole('banner');

    await userEvent.click(within(banner).getByRole('button', { name: 'Open menu' }));
    await screen.findByRole('dialog', { name: 'Site menu' }, LAZY);

    await expectNoAxeViolations();
  });
});
