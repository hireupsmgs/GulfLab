import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { TopBar, type TopBarProps } from './TopBar';

const topBar: TopBarProps['topBar'] = {
  address: { label: 'Address', value: 'St 13, Doha', href: 'https://maps.example.com' },
  contacts: [
    { type: 'phone', label: 'Phone', value: '(+974) 1111', href: 'tel:+9741111' },
    { type: 'fax', label: 'Fax', value: '(+974) 2222' },
    { type: 'whatsapp', label: 'WhatsApp', value: '(+974) 3333', href: 'https://wa.me/9743333' },
  ],
};
const language: TopBarProps['language'] = {
  label: 'Language',
  comingSoon: 'Coming soon',
  options: [
    { locale: 'en', label: 'En', available: true },
    { locale: 'ar', label: 'عربي', available: false },
  ],
};

describe('TopBar', () => {
  it('links the address, phone and WhatsApp; the fax number is plain text', () => {
    renderWithProviders(<TopBar topBar={topBar} language={language} />);

    expect(screen.getByRole('link', { name: /Address:\s*St 13, Doha/ })).toHaveAttribute(
      'href',
      'https://maps.example.com',
    );
    expect(screen.getByRole('link', { name: /Phone:\s*\(\+974\) 1111/ })).toHaveAttribute(
      'href',
      'tel:+9741111',
    );
    expect(screen.getByRole('link', { name: /WhatsApp:\s*\(\+974\) 3333/ })).toHaveAttribute(
      'href',
      'https://wa.me/9743333',
    );
    expect(screen.getByText('(+974) 2222').closest('a')).toBeNull();
  });

  it('holds the language toggle', () => {
    renderWithProviders(<TopBar topBar={topBar} language={language} />);
    const group = screen.getByRole('group', { name: 'Language' });

    expect(within(group).getByRole('link', { name: 'En' })).toHaveAttribute('aria-current', 'true');
    expect(within(group).getByRole('button', { name: 'عربي' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('is part of the page banner when rendered by the header', async () => {
    const { Header } = await import('./Header');
    renderWithProviders(<Header />);
    const banner = await screen.findByRole('banner');

    expect(banner).toHaveTextContent('(+974) 4407 6187');
  });
});
