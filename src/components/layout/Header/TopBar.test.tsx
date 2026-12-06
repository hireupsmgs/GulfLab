import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { TopBar, type TopBarProps } from './TopBar';

const topBar: TopBarProps['topBar'] = {
  followUs: 'Follow us on:',
  customerService: { label: 'Customer service:', value: '800 1808', href: 'tel:8001808' },
  desk: {
    open: 'Doha desk open now',
    closed: 'Doha desk closed now',
    timeZone: 'Asia/Qatar',
    hours: [{ day: 'sun', open: '07:00', close: '17:00' }],
  },
};
const social: TopBarProps['social'] = [
  { network: 'linkedin', label: 'Gulf Laboratories on LinkedIn', href: 'https://example.com' },
];

describe('TopBar', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('links to the social profile and the customer service number', () => {
    renderWithProviders(<TopBar topBar={topBar} social={social} />);

    expect(screen.getByRole('link', { name: /Gulf Laboratories on LinkedIn/ })).toHaveAttribute(
      'href',
      'https://example.com',
    );
    expect(screen.getByRole('link', { name: /Customer service:\s*800 1808/ })).toHaveAttribute(
      'href',
      'tel:8001808',
    );
  });

  it('shows open during the desk hours and closed outside them', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2025-12-07T06:30:00Z')); // Sunday 09:30 in Doha
    const { unmount } = renderWithProviders(<TopBar topBar={topBar} social={social} />);
    expect(screen.getByText('Doha desk open now')).toBeInTheDocument();
    unmount();

    vi.setSystemTime(new Date('2025-12-07T16:00:00Z')); // Sunday 19:00 in Doha
    renderWithProviders(<TopBar topBar={topBar} social={social} />);
    expect(screen.getByText('Doha desk closed now')).toBeInTheDocument();
  });

  it('is part of the page banner when rendered by the header', async () => {
    const { Header } = await import('./Header');
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');

    expect(banner).toHaveTextContent('800 1808');
  });
});
