import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

    const nav = within(banner).getByRole('navigation', { name: 'Main' });
    const links = within(nav).getAllByRole('link');
    // Home and News are menu-only: the bar shows the design's 6 links.
    expect(links).toHaveLength(6);
    expect(links[0]).toHaveTextContent('Ground investigation');
    expect(within(nav).queryByRole('link', { name: 'News' })).not.toBeInTheDocument();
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

  it('has the Customer Login and download links', async () => {
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');

    expect(within(banner).getByRole('link', { name: 'Customer login' })).toHaveAttribute(
      'href',
      '/customer-login',
    );
    const download = within(banner).getByRole('link', { name: 'Download company profile (PDF)' });
    expect(download).toHaveAttribute('href', '/downloads/company-profile.pdf');
    expect(download).toHaveAttribute('download');
  });
});
