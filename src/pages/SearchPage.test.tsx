import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';

const LAZY = { timeout: 6_000 };

async function renderSearch(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  const field = await screen.findByRole('searchbox', {}, LAZY);
  return { router, field };
}

describe('SearchPage', { timeout: 15_000 }, () => {
  it('is ready to type, searches while typing and keeps the words in the URL', async () => {
    const { router, field } = await renderSearch('/search');
    await waitFor(() => {
      expect(field).toHaveFocus();
    });

    await userEvent.type(field, 'drilling');

    expect(screen.getByRole('link', { name: /^Service Drilling/ })).toHaveAttribute(
      'href',
      '/drilling',
    );
    await waitFor(() => {
      expect(router.state.location.search).toBe('?q=drilling');
    });
  });

  it('offers the chat when nothing is found, and clears', async () => {
    const { field } = await renderSearch('/search?q=zzz');

    expect(screen.getByRole('heading', { name: 'No results for “zzz”' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ask Gulf Labs Intelligence' })).toHaveAttribute(
      'href',
      '/search?q=zzz&panel=chat',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(field).toHaveValue('');
    expect(field).toHaveFocus();
    expect(screen.queryByRole('heading', { name: /No results/ })).toBeNull();
  });

  it('sorts by date and closes to the home page when opened directly', async () => {
    const { router } = await renderSearch('/ar/search?q=ا');

    await userEvent.click(screen.getByRole('button', { name: 'التاريخ' }));
    await waitFor(() => {
      expect(router.state.location.search).toContain('sort=date');
    });

    await userEvent.click(screen.getByRole('button', { name: 'إغلاق' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/ar');
    });
  });
});
