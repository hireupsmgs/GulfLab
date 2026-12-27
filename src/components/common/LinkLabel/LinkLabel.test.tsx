import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinkLabel } from './LinkLabel';

describe('LinkLabel', () => {
  it('underlines the text itself, inside an element the layout can style', () => {
    render(
      <a href="/news">
        <LinkLabel className="label" dir="ltr">
          Read more
        </LinkLabel>
      </a>,
    );

    expect(screen.getByRole('link', { name: 'Read more' })).toBeInTheDocument();
    const text = screen.getByText('Read more');
    expect(text).toHaveClass('link-underline');
    expect(text.parentElement).toHaveClass('label');
    expect(text.parentElement).toHaveAttribute('dir', 'ltr');
  });
});
