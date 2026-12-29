import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { withBase } from '@/config/basePath';
import type { ImageContent } from '@/types/content';
import { ContentImage } from './ContentImage';

const logo: ImageContent = {
  src: '/images/logo-576.webp',
  srcSet: [
    { src: '/images/logo-308.webp', width: 308 },
    { src: '/images/logo-576.webp', width: 576 },
  ],
  alt: 'Gulf Laboratories',
  width: 308,
  height: 61,
};

describe('ContentImage', () => {
  it('renders a responsive, dimensioned image', () => {
    render(<ContentImage image={logo} />);
    const img = screen.getByRole('img', { name: 'Gulf Laboratories' });

    expect(img).toHaveAttribute(
      'srcset',
      `${withBase('/images/logo-308.webp')} 308w, ${withBase('/images/logo-576.webp')} 576w`,
    );
    expect(img).toHaveAttribute('sizes', '308px');
    expect(img).toHaveAttribute('width', '308');
    expect(img).toHaveAttribute('height', '61');
  });

  it('lazy-loads by default and loads eagerly with high priority when asked', () => {
    const { unmount } = render(<ContentImage image={logo} />);
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
    unmount();

    render(<ContentImage image={logo} priority sizes="100vw" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).toHaveAttribute('sizes', '100vw');
  });

  it('shows a placeholder until loaded', () => {
    const { container } = render(<ContentImage image={logo} />);
    const frame = container.firstElementChild;

    expect(frame).toHaveClass('loading');
    fireEvent.load(screen.getByRole('img'));
    expect(frame).toHaveClass('loaded');
  });

  it('keeps its footprint and accessible name when the file fails', () => {
    const { container } = render(<ContentImage image={logo} />);
    fireEvent.error(screen.getByRole('img'));

    const frame = container.firstElementChild as HTMLElement;
    expect(frame).toHaveClass('error');
    expect(frame.style.aspectRatio).toBe('308 / 61');
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Gulf Laboratories' })).toBeInTheDocument();
  });

  it('renders nothing announceable for a failed decorative image', () => {
    const { container } = render(<ContentImage image={{ ...logo, alt: '' }} />);
    const img = container.querySelector('img');
    if (!img) throw new Error('expected an <img> before the error');
    fireEvent.error(img);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
