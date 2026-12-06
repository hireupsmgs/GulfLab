import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel';

const slides = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, content: <p>Slide {id}</p> }));

function renderCarousel() {
  return render(
    <Carousel
      slides={slides}
      label="Latest news"
      paginationLabel="Choose page"
      pageLabelTemplate="Go to page {page} of {total}"
    />,
  );
}

/** jsdom has no layout: simulate a track 400px wide showing 1000px of cards. */
function mockTrackSize({ scrollWidth = 1000, clientWidth = 400 } = {}) {
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
  const scrollTo = vi.fn();
  HTMLElement.prototype.scrollTo = scrollTo;
  return { scrollTo };
}

describe('Carousel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is a named region holding a list of slides', () => {
    renderCarousel();

    expect(screen.getByRole('region', { name: 'Latest news' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('hides the dots when everything fits', () => {
    renderCarousel(); // jsdom reports zero widths

    expect(screen.queryByRole('group', { name: 'Choose page' })).not.toBeInTheDocument();
  });

  it('shows one labelled dot per page, marking the current one', () => {
    mockTrackSize();
    renderCarousel();

    const dots = screen.getAllByRole('button', { name: /Go to page \d of 3/ });
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAttribute('aria-current', 'true');
    expect(dots[1]).not.toHaveAttribute('aria-current');
  });

  it('scrolls leftwards (negative offsets) in right-to-left layouts', async () => {
    const { scrollTo } = mockTrackSize();
    renderCarousel();
    screen.getByRole('list').style.direction = 'rtl';

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2 of 3' }));

    expect(scrollTo).toHaveBeenCalledWith({ left: -400 });
  });

  it('tracks the current page as the track scrolls, including RTL negative scroll positions', async () => {
    mockTrackSize();
    const scrollLeft = vi.spyOn(HTMLElement.prototype, 'scrollLeft', 'get').mockReturnValue(-800);
    renderCarousel();

    fireEvent.scroll(screen.getByRole('list'));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Go to page 3 of 3' })).toHaveAttribute(
        'aria-current',
        'true',
      );
    });
    scrollLeft.mockRestore();
  });

  it('scrolls to a page when its dot is pressed', async () => {
    const { scrollTo } = mockTrackSize();
    renderCarousel();

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 3 of 3' }));

    expect(scrollTo).toHaveBeenCalledWith({ left: 800 });
    expect(screen.getByRole('button', { name: 'Go to page 3 of 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('follows manual scrolling (swipe or trackpad)', async () => {
    mockTrackSize();
    renderCarousel();
    const track = screen.getByRole('list');
    vi.spyOn(track, 'scrollLeft', 'get').mockReturnValue(400);

    fireEvent.scroll(track);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Go to page 2 of 3' })).toHaveAttribute(
        'aria-current',
        'true',
      );
    });
  });

  it('makes the track keyboard-focusable only when its slides have nothing focusable', () => {
    const { unmount } = renderCarousel(); // slides are plain paragraphs
    const track = screen.getByRole('list', { name: 'Latest news' });
    expect(track).toHaveAttribute('tabindex', '0');
    unmount();

    render(
      <Carousel
        slides={[{ id: 'a', content: <a href="/a">Read A</a> }]}
        label="With links"
        paginationLabel="Choose page"
        pageLabelTemplate="Go to page {page} of {total}"
      />,
    );
    expect(screen.getByRole('list')).not.toHaveAttribute('tabindex');
  });
});
