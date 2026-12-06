import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { CommonContent } from '@/types/content';
import { LanguageToggle } from './LanguageToggle';

const language: CommonContent['header']['language'] = {
  label: 'Language',
  comingSoon: 'Coming soon',
  options: [
    { locale: 'en', label: 'EN', available: true },
    { locale: 'ar', label: 'عربي', available: false },
  ],
};

describe('LanguageToggle', () => {
  it('is a named group that marks English as current', () => {
    render(<LanguageToggle language={language} />);

    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByText('EN')).toHaveAttribute('aria-current', 'true');
  });

  it('keeps Arabic focusable but disabled, with the coming-soon note and correct language', async () => {
    render(<LanguageToggle language={language} />);
    const arabic = screen.getByRole('button', { name: 'عربي' });

    expect(arabic).toHaveAttribute('aria-disabled', 'true');
    expect(arabic).toHaveAccessibleDescription('Coming soon');
    expect(arabic).toHaveAttribute('lang', 'ar');
    expect(arabic).toHaveAttribute('dir', 'rtl');

    await userEvent.tab();
    expect(arabic).toHaveFocus();
  });

  it('does nothing when the unavailable language is activated', async () => {
    render(<LanguageToggle language={language} />);

    await userEvent.click(screen.getByRole('button', { name: 'عربي' }));

    expect(screen.getByText('EN')).toHaveAttribute('aria-current', 'true');
    expect(document.documentElement).not.toHaveAttribute('lang', 'ar');
  });

  it('renders an available language as a plain button with no coming-soon note', () => {
    render(
      <LanguageToggle
        language={{
          ...language,
          options: [
            { locale: 'en', label: 'EN', available: true },
            { locale: 'ar', label: 'عربي', available: true },
          ],
        }}
      />,
    );
    const arabic = screen.getByRole('button', { name: 'عربي' });

    expect(arabic).not.toHaveAttribute('aria-disabled');
    expect(arabic).not.toHaveAccessibleDescription();
    expect(arabic).toHaveAttribute('dir', 'rtl');
  });
});
