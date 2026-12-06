import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { Footer } from './Footer';

async function renderFooter() {
  renderWithProviders(<Footer />);
  return screen.findByRole('contentinfo');
}

describe('Footer', () => {
  it('shows a hidden skeleton while content loads', () => {
    renderWithProviders(<Footer />);

    expect(screen.getByTestId('footer-skeleton')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a dark contentinfo landmark with a named footer navigation', async () => {
    const footer = await renderFooter();

    expect(footer).toHaveAttribute('data-theme', 'dark');
    const nav = within(footer).getByRole('navigation', { name: 'Footer' });
    expect(within(nav).getByRole('heading', { level: 2, name: 'Site map' })).toBeInTheDocument();
    expect(within(nav).getByRole('heading', { level: 2, name: 'Activity' })).toBeInTheDocument();
    expect(within(nav).getAllByRole('link')).toHaveLength(12);
  });

  it('renders the address semantically with a directions link to maps', async () => {
    const footer = await renderFooter();

    expect(within(footer).getByText(/Salwa Industrial Area/).tagName).toBe('ADDRESS');
    const directions = within(footer).getByRole('link', { name: /Get direction/ });
    expect(directions).toHaveAttribute('target', '_blank');
    expect(directions).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('links phone and email, but keeps fax as plain text', async () => {
    const footer = await renderFooter();

    expect(within(footer).getByRole('link', { name: /4407 6187/ })).toHaveAttribute(
      'href',
      'tel:+97444076187',
    );
    expect(within(footer).getByRole('link', { name: 'gulflabs@mannai.com.qa' })).toHaveAttribute(
      'href',
      'mailto:gulflabs@mannai.com.qa',
    );
    expect(within(footer).queryByRole('link', { name: /4407 6445/ })).not.toBeInTheDocument();
    expect(within(footer).getByText('(+974) 4407 6445')).toBeInTheDocument();
  });

  it('hides the watermark from assistive technology', async () => {
    const footer = await renderFooter();
    const watermark = within(footer).getByText('G').parentElement;

    expect(watermark).toHaveAttribute('aria-hidden', 'true');
  });

  it('offers a native back-to-top link', async () => {
    const footer = await renderFooter();

    expect(within(footer).getByRole('link', { name: 'Go to top' })).toHaveAttribute('href', '#top');
  });

  it('shows the current year in the copyright and the partner logo link', async () => {
    const footer = await renderFooter();

    expect(
      within(footer).getByText(
        new RegExp(`All Rights Reserved ${String(new Date().getFullYear())}`),
      ),
    ).toBeInTheDocument();
    expect(within(footer).getByRole('img', { name: 'Mannai Corporation' })).toBeInTheDocument();
  });
});
