import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackToTop } from './BackToTop';

/** jsdom has no layout: say how far the page is scrolled and where the footer's button is. */
function scrollPage({ scrollY, footerButtonTop }: { scrollY: number; footerButtonTop: number }) {
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(scrollY);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, footerButtonTop, 42, 42),
  );
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

describe('BackToTop', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows only the footer button at the top of the page', () => {
    render(<BackToTop label="Go to top" />);

    expect(screen.getAllByRole('link', { name: 'Go to top' })).toHaveLength(1);
  });

  it('floats a second button while scrolling, until the footer button is on screen', () => {
    render(<BackToTop label="Go to top" />);

    scrollPage({ scrollY: 2000, footerButtonTop: 5000 });
    const links = screen.getAllByRole('link', { name: 'Go to top' });
    expect(links).toHaveLength(2);
    expect(links[1]).toHaveAttribute('href', '#top');

    scrollPage({ scrollY: 6500, footerButtonTop: 300 });
    expect(screen.getAllByRole('link', { name: 'Go to top' })).toHaveLength(1);
  });
});
