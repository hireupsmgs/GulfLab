import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { SmartLink } from './SmartLink';

describe('SmartLink', () => {
  it('opens external links in a new tab safely and announces it', async () => {
    renderWithProviders(<SmartLink href="https://www.mannai.com">Mannai</SmartLink>);

    // jsdom's name calculation drops the leading space that browsers keep, hence \s?.
    const link = await screen.findByRole('link', { name: /^Mannai\s?\(opens in a new tab\)$/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it.each(['/drilling', '#main', 'tel:+97444076187', 'mailto:info@mannai.com.qa'])(
    'renders %s as a normal same-tab link',
    (href) => {
      renderWithProviders(<SmartLink href={href}>Go</SmartLink>);
      const link = screen.getByRole('link', { name: 'Go' });

      expect(link).toHaveAttribute('href', href);
      expect(link).not.toHaveAttribute('target');
      expect(link).not.toHaveAttribute('rel');
    },
  );
});
