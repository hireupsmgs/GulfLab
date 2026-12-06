import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';
import * as localContent from '@/content/localContent';
import type { ContentNamespace } from '@/content/registry';
import { RouteErrorPage } from './RouteErrorPage';

const LAZY = { timeout: 6_000 };
const realLoad = localContent.loadLocalContent;

/** Namespaces whose local content load currently fails. */
const failing = new Set<ContentNamespace>();

function renderRoute(path: string) {
  render(
    <AppProviders>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </AppProviders>,
  );
}

async function expectErrorThenRecover(heading: { name: string | RegExp }) {
  const retry = await screen.findByRole('button', { name: 'Try again' }, LAZY);
  expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  // Generic copy only: the planted internal error text must never reach the page.
  expect(document.body).not.toHaveTextContent('internal-detail-42');

  failing.clear();
  await userEvent.click(retry);

  expect(await screen.findByRole('heading', { level: 1, ...heading }, LAZY)).toBeInTheDocument();
}

describe('page error states', () => {
  beforeEach(() => {
    vi.spyOn(localContent, 'loadLocalContent').mockImplementation((namespace, locale) =>
      failing.has(namespace)
        ? Promise.reject(new Error('internal-detail-42'))
        : realLoad(namespace, locale),
    );
  });

  afterEach(() => {
    failing.clear();
    vi.restoreAllMocks();
  });

  it('Home shows a generic error when its content fails, and Retry recovers', async () => {
    failing.add('home');
    renderRoute('/');

    await expectErrorThenRecover({ name: /Gulf Laboratories/ });
  });

  it('a placeholder page shows a generic error when page meta fails, and Retry recovers', async () => {
    failing.add('pages');
    renderRoute('/drilling');

    await expectErrorThenRecover({ name: 'Drilling' });
  });

  it('the 404 page falls back to built-in text when shared content fails, and Retry recovers', async () => {
    failing.add('common');
    renderRoute('/no-such-page');
    await screen.findByRole('button', { name: 'Try again' }, LAZY);

    // Regression: the loading and error screens read `common` themselves, which once made
    // every remount refetch it, looping thousands of times a second.
    const commonLoads = () =>
      vi.mocked(localContent.loadLocalContent).mock.calls.filter(([ns]) => ns === 'common').length;
    const settled = commonLoads();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(commonLoads()).toBe(settled);
    expect(settled).toBeLessThanOrEqual(2);

    await expectErrorThenRecover({ name: 'Page not found' });
  });
});

describe('RouteErrorPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows generic copy for a crashed route, logs the error in development, and reloads on Retry', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reload = vi.fn();
    vi.stubGlobal('location', { href: window.location.href, reload });
    const crash = new Error('internal-detail-42');
    const router = createMemoryRouter([
      {
        path: '/',
        Component: () => {
          throw crash;
        },
        ErrorBoundary: RouteErrorPage,
      },
    ]);
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(document.body).not.toHaveTextContent('internal-detail-42');
    expect(consoleError).toHaveBeenCalledWith('Route error', crash);
    expect(reload).toHaveBeenCalledOnce();
  });
});
