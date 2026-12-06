import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tag } from '@/components/common/Tag/Tag';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { ArrowLink } from './ArrowLink';

describe('ArrowLink', () => {
  it('is a link named by its label, with the arrow circle hidden from assistive tech', () => {
    const { container } = renderWithProviders(
      <ArrowLink href="/who-we-are">Know more about Gulf Labs</ArrowLink>,
    );

    const link = screen.getByRole('link', { name: 'Know more about Gulf Labs' });
    expect(link).toHaveAttribute('href', '/who-we-are');
    expect(container.querySelector('[aria-hidden="true"] svg')).toHaveAttribute(
      'data-icon',
      'arrow-outward',
    );
  });

  it('uses the light tone by default and the yellow tone on dark backgrounds', () => {
    renderWithProviders(
      <>
        <ArrowLink href="/a">Light</ArrowLink>
        <ArrowLink href="/b" tone="onDark">
          Dark
        </ArrowLink>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Light' })).toHaveClass('onLight');
    expect(screen.getByRole('link', { name: 'Dark' })).toHaveClass('onDark');
  });
});

describe('Tag', () => {
  it('renders its label', () => {
    render(<Tag>News</Tag>);

    expect(screen.getByText('News')).toHaveClass('tag');
  });
});
