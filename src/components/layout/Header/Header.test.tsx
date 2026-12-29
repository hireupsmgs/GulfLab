import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { withBase } from '@/config/basePath';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { Header } from './Header';

describe('Header', () => {
  it('shows a hidden, same-size skeleton while content loads', () => {
    renderWithProviders(<Header />);

    expect(screen.getByTestId('header-skeleton')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders the banner with skip link, home link and main navigation from content', async () => {
    renderWithProviders(<Header />);

    const banner = await screen.findByRole('banner');
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skip).toHaveAttribute('href', '#main');
    expect(within(banner).getByRole('link', { name: 'Gulf Laboratories home' })).toHaveAttribute(
      'href',
      '/',
    );

    // The design's bar: the "Activity" dropdown and "Who we are".
    const nav = within(banner).getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('button', { name: 'Activity' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(within(nav).getByRole('link', { name: 'Who we are' })).toHaveAttribute(
      'href',
      '/who-we-are',
    );
  });

  it('opens the Activity dropdown with its 4 services, and closes it with Escape', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');
    const activity = within(banner).getByRole('button', { name: 'Activity' });

    await user.click(activity);
    expect(activity).toHaveAttribute('aria-expanded', 'true');
    const nav = within(banner).getByRole('navigation', { name: 'Main' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual([
      '/laboratory-testing', // the feature card's "Explore all" link
      '/ground-investigation',
      '/laboratory-testing',
      '/drilling',
      '/environmental-analyses',
      '/who-we-are',
    ]);
    // Petroleum testing and Food analysis are left out of Activity (still in the site menu).
    expect(within(nav).queryByRole('link', { name: /Petroleum testing|Food analysis/ })).toBeNull();

    await user.keyboard('{Escape}');
    expect(activity).toHaveAttribute('aria-expanded', 'false');
    expect(activity).toHaveFocus();
  });

  it('links to the search page and opens the quote form over the current page', async () => {
    renderWithProviders(<Header />, { route: '/drilling?x=1' });
    const banner = await screen.findByRole('banner');

    expect(within(banner).getByRole('link', { name: 'Search' })).toHaveAttribute('href', '/search');
    expect(within(banner).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/drilling?x=1&panel=quote',
    );
  });

  it('keeps only the top bar on the search page, as designed', async () => {
    renderWithProviders(<Header />, { route: '/ar/search' });
    const banner = await screen.findByRole('banner');

    expect(within(banner).getByRole('link', { name: 'En' })).toHaveAttribute('href', '/search');
    expect(within(banner).queryByRole('navigation')).toBeNull();
  });

  it('places the skip link before the header in tab order', async () => {
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');
    const skip = screen.getByRole('link', { name: 'Skip to main content' });

    expect(skip.compareDocumentPosition(banner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('includes the language toggle and the menu button', async () => {
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');

    expect(within(banner).getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(within(banner).getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });

  it('has the Log in dropdown (Customer login) and, in the menu, the download link', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');

    await user.click(within(banner).getByRole('button', { name: 'Log in' }));
    expect(within(banner).getAllByRole('link', { name: 'Customer login' })[0]).toHaveAttribute(
      'href',
      '/customer-login',
    );
    await user.keyboard('{Escape}');
    await user.click(within(banner).getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('dialog', { name: 'Site menu' });
    const download = within(menu).getByRole('link', { name: 'Download company profile (PDF)' });
    expect(download).toHaveAttribute('href', withBase('/downloads/company-profile.pdf'));
    expect(download).toHaveAttribute('download');
  });
});
