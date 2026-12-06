import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from './Container';

describe('Container', () => {
  it('renders a div with the content width by default', () => {
    const { container } = render(<Container>content</Container>);

    expect(container.firstElementChild?.tagName).toBe('DIV');
    expect(container.firstElementChild).toHaveClass('container', 'content');
  });

  it('renders the requested element and width', () => {
    render(
      <Container as="nav" width="narrow" className="extra">
        links
      </Container>,
    );

    expect(screen.getByRole('navigation')).toHaveClass('container', 'narrow', 'extra');
  });
});

describe('VisuallyHidden', () => {
  it('keeps text available to screen readers', () => {
    render(<VisuallyHidden>opens in a new tab</VisuallyHidden>);

    expect(screen.getByText('opens in a new tab')).toHaveClass('visually-hidden');
  });
});
