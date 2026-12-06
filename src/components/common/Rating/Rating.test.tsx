import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fillTemplate } from '@/utils/fillTemplate';
import { Rating } from './Rating';

describe('Rating', () => {
  it('is announced once as a phrase; the stars are decorative', () => {
    const { container } = render(<Rating value={5} label="Rated 5 out of 5" />);

    expect(screen.getByRole('img', { name: 'Rated 5 out of 5' })).toBeInTheDocument();
    const stars = container.querySelectorAll('svg');
    expect(stars).toHaveLength(5);
    stars.forEach((star) => {
      expect(star).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('fills whole stars and clamps out-of-range values', () => {
    const { container, rerender } = render(<Rating value={3.4} label="x" />);
    expect(container.querySelectorAll('svg.filled')).toHaveLength(3);
    expect(container.querySelectorAll('svg.empty')).toHaveLength(2);

    rerender(<Rating value={9} label="x" />);
    expect(container.querySelectorAll('svg.filled')).toHaveLength(5);

    rerender(<Rating value={-2} max={4} label="x" />);
    expect(container.querySelectorAll('svg.empty')).toHaveLength(4);
  });
});

describe('fillTemplate', () => {
  it('replaces known placeholders and leaves unknown ones visible', () => {
    expect(fillTemplate('Rated {value} out of {max}', { value: 4, max: 5 })).toBe(
      'Rated 4 out of 5',
    );
    expect(fillTemplate('Hello {name}', {})).toBe('Hello {name}');
  });
});
