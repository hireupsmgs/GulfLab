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

  it('search page has no violations, with results and with none', async () => {
    renderRoute('/search?q=testing');
    await screen.findByRole('link', { name: /Laboratory testing Laboratory/ }, LAZY);
    await expectNoAxeViolations();

    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    await screen.findByRole('heading', { name: /No results/ });
    await expectNoAxeViolations();
  });

  it('quote form has no violations, with its errors shown', async () => {
    renderRoute('/ar/drilling?panel=quote');
    await userEvent.click(await screen.findByRole('button', { name: 'إرسال الاستفسار' }, LAZY));

    await expectNoAxeViolations();
  });

  it('contact form has no violations, with its errors shown', async () => {
    renderRoute('/ar/drilling?panel=contact');
    const dialog = await screen.findByRole('dialog', { name: 'تواصل معنا' }, LAZY);
    await userEvent.click(within(dialog).getByRole('button', { name: 'إرسال' }));

    // Only the dialog: axe in jsdom doesn't know that an open one makes the page behind it inert,
    // so it would report the header, which the design shows in both, as a duplicate.
    await expectNoAxeViolations(dialog);
  });

  it('chat has no violations, with a question asked', async () => {
    renderRoute('/drilling?panel=chat');
    await userEvent.type(
      await screen.findByRole('textbox', { name: 'Your question' }, LAZY),
      'Hello{Enter}',
    );
    await screen.findByText(/isn’t connected yet/);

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
