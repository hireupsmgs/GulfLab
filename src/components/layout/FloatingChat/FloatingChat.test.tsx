import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { FloatingChat } from './FloatingChat';

describe('FloatingChat', () => {
  it('opens the chat over the current page', async () => {
    renderWithProviders(<FloatingChat />, { route: '/drilling' });

    const link = await screen.findByRole('link', { name: 'Open Gulf Labs chat' });
    expect(link).toHaveAttribute('href', '/drilling?panel=chat');
    expect(link).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('shows a still image to visitors who prefer reduced motion', async () => {
    const { container } = renderWithProviders(<FloatingChat />);
    await screen.findByRole('link');

    expect(container.querySelector('source')).toHaveAttribute(
      'media',
      '(prefers-reduced-motion: reduce)',
    );
  });
});
