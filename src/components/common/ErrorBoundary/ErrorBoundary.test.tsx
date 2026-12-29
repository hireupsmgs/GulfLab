import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { withBase } from '@/config/basePath';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { ErrorBoundary } from './ErrorBoundary';

const SECRET = 'db password is hunter2';

function Thrower(): never {
  throw new Error(SECRET);
}

describe('error handling', () => {
  beforeEach(() => {
    // React and the router log caught errors; keep test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ErrorBoundary shows the fallback, never the error, and can reset', async () => {
    let shouldThrow = true;
    function MaybeThrow() {
      if (shouldThrow) throw new Error(SECRET);
      return <p>Recovered</p>;
    }

    render(
      <ErrorBoundary
        fallback={(reset) => (
          <button
            type="button"
            onClick={() => {
              shouldThrow = false;
              reset();
            }}
          >
            Try again
          </button>
        )}
      >
        <MaybeThrow />
      </ErrorBoundary>,
    );

    expect(screen.queryByText(new RegExp(SECRET))).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Recovered')).toBeInTheDocument();
  });

  it('RouteErrorPage shows generic copy with recovery actions, never the error', async () => {
    const router = createMemoryRouter([
      { path: '/', Component: Thrower, ErrorBoundary: RouteErrorPage },
    ]);
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      withBase('/'),
    );
    expect(document.body).not.toHaveTextContent(SECRET);
  });
});
