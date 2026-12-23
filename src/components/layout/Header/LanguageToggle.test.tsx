import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { CommonContent } from '@/types/content';
import { LanguageToggle } from './LanguageToggle';

const language: CommonContent['header']['language'] = {
  label: 'Language',
  comingSoon: 'Coming soon',
  options: [
    { locale: 'en', label: 'En', available: true },
    { locale: 'ar', label: 'عربي', available: true },
  ],
};

function Path() {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
}

const renderToggle = (route: string, content = language) =>
  renderWithProviders(
    <>
      <LanguageToggle language={content} />
      <Path />
    </>,
    { route },
  );

describe('LanguageToggle', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('is a named group that marks the language of the current page', () => {
    renderToggle('/ar/drilling');

    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'عربي' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'En' })).not.toHaveAttribute('aria-current');
  });

  it('links to the same page in each language, not the home page', () => {
    renderToggle('/drilling');
    const arabic = screen.getByRole('link', { name: 'عربي' });

    expect(arabic).toHaveAttribute('href', '/ar/drilling');
    expect(arabic).toHaveAttribute('hreflang', 'ar');
    expect(arabic).toHaveAttribute('lang', 'ar');
    expect(arabic).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('link', { name: 'En' })).toHaveAttribute('href', '/drilling');
  });

  it('switches in place, keeps the query and remembers the choice', async () => {
    renderToggle('/ar/news?page=2');

    await userEvent.click(screen.getByRole('link', { name: 'En' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/^\/news\?page=2$/);
    });
    expect(window.localStorage.getItem('gulf-labs-locale')).toBe('en');
  });

  it('keeps an unavailable language focusable but disabled, with a coming-soon note', async () => {
    renderToggle('/', {
      ...language,
      options: [
        { locale: 'en', label: 'En', available: true },
        { locale: 'ar', label: 'عربي', available: false },
      ],
    });
    const arabic = screen.getByRole('button', { name: 'عربي' });

    expect(arabic).toHaveAttribute('aria-disabled', 'true');
    expect(arabic).toHaveAccessibleDescription('Coming soon');
    await userEvent.click(arabic);
    expect(screen.getByRole('status')).toHaveTextContent('/');
  });
});
