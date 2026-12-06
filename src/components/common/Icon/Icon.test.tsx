import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';
import { ICONS } from './icons';

describe('Icon', () => {
  it('is hidden from assistive technology when decorative', () => {
    const { container } = render(<Icon name="phone" />);
    const svg = container.querySelector('svg');

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('exposes an accessible name when labelled', () => {
    render(<Icon name="mail" label="Email" />);

    expect(screen.getByRole('img', { name: 'Email' })).toBeInTheDocument();
  });

  it('paints fill icons and stroke icons with currentColor', () => {
    const { container } = render(
      <>
        <Icon name="globe" />
        <Icon name="chevron-down" />
      </>,
    );
    const [fillPath, strokePath] = container.querySelectorAll('path');

    expect(fillPath).toHaveAttribute('fill', 'currentColor');
    expect(strokePath).toHaveAttribute('stroke', 'currentColor');
    expect(strokePath).toHaveAttribute('fill', 'none');
  });

  it('applies the size class and contains no hard-coded colours', () => {
    const { container } = render(<Icon name="menu-grid" size="lg" />);

    expect(container.querySelector('svg')).toHaveClass('icon', 'lg');
    for (const icon of Object.values(ICONS)) {
      expect(icon.d).not.toMatch(/#|rgb/i);
    }
  });

  it("rotates the shared arrow path for the design's ↗ arrow", () => {
    const { container } = render(<Icon name="arrow-outward" />);

    expect(container.querySelector('path')).toHaveAttribute('transform', 'rotate(-30 12 12)');
  });
});
