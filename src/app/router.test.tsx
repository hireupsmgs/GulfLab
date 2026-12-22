import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { loadLocalContent } from '@/content/localContent';
import { NOT_FOUND_KEY, ROUTES } from './routes';
import { routes } from './router';

/**
 * Lazy page chunks + content JSON can take a few seconds on a cold first import, especially when
 * the whole suite runs in parallel and competes for CPU.
 */
const LAZY = { timeout: 6_000 };

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return router;
}

describe('app routes', () => {
  it('renders the home page with the site name as title', async () => {
    renderApp('/');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Gulf Laboratories' }, LAZY),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe('Gulf Laboratories');
    });
  });

  it('renders a placeholder page with its title and meta description', async () => {
    renderApp('/drilling');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Drilling' }, LAZY),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe('Drilling | Gulf Laboratories');
    });
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      expect.stringMatching(/drilling/i),
    );
  });

  it('shows the 404 page with a way home for unknown URLs', async () => {
    renderApp('/no-such-page');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }, LAZY),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('marks the current page in the main navigation, including inside Activity', async () => {
    renderApp('/drilling');
    const banner = await screen.findByRole('banner', {}, LAZY);
    const nav = within(banner).getByRole('navigation', { name: 'Main' });

    await userEvent.click(within(nav).getByRole('button', { name: 'Activity' }));
    expect(within(nav).getByRole('link', { name: /^Drilling/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Who we are' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('moves focus to the new page heading after navigating', async () => {
    const router = renderApp('/');
    await screen.findByRole('heading', { level: 1, name: 'Gulf Laboratories' }, LAZY);
    const nav = within(screen.getByRole('banner')).getByRole('navigation', { name: 'Main' });

    await userEvent.click(within(nav).getByRole('link', { name: 'Who we are' }));

    const heading = await screen.findByRole('heading', { level: 1, name: /who we are/i }, LAZY);
    expect(router.state.location.pathname).toBe('/who-we-are');
    await waitFor(() => {
      expect(heading).toHaveFocus();
    });
  });

  it('keeps placeholder and 404 pages out of search results, but not the home page', async () => {
    const router = renderApp('/drilling');
    await screen.findByRole('heading', { level: 1, name: 'Drilling' }, LAZY);
    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    });

    await router.navigate('/');
    await screen.findByRole('heading', { level: 1, name: 'Gulf Laboratories' }, LAZY);
    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')).toBeNull();
    });
  });

  it('has page content for every route and the 404 page', async () => {
    const pages = (await loadLocalContent('pages', 'en')) as { routes: Record<string, unknown> };

    for (const key of [...Object.keys(ROUTES), NOT_FOUND_KEY]) {
      expect(pages.routes, `missing pages.json entry "${key}"`).toHaveProperty(key);
    }
  });
});
