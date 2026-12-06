import { useCallback, useEffect, useState, type RefObject } from 'react';

/**
 * Leftover scroll narrower than this (px) isn't a page: it absorbs the track's padding (room for
 * focus rings and shadows) and sub-pixel widths. Far smaller than any card.
 */
const PAGE_EPSILON_PX = 32;

export interface CarouselPages {
  pageCount: number;
  activePage: number;
  goToPage: (page: number) => void;
}

/**
 * Tracks a horizontal scroll-snap track as "pages" (one viewport width each): how many there
 * are, which is showing, and how to scroll to one. Works in RTL (negative scrollLeft).
 */
export function useCarouselPages(trackRef: RefObject<HTMLElement | null>): CarouselPages {
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const pages = Math.ceil((track.scrollWidth - PAGE_EPSILON_PX) / track.clientWidth);
    setPageCount(Math.max(1, pages));
    setActivePage(Math.round(Math.abs(track.scrollLeft) / track.clientWidth));
  }, [trackRef]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    track.addEventListener('scroll', onScroll, { passive: true });

    const resizeObserver =
      typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(track);
    window.addEventListener('resize', measure);

    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [trackRef, measure]);

  const goToPage = useCallback(
    (page: number) => {
      const track = trackRef.current;
      if (!track) return;
      const direction = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
      // Smoothness comes from CSS scroll-behavior, which is off for reduced motion.
      track.scrollTo({ left: page * track.clientWidth * direction });
      setActivePage(page);
    },
    [trackRef],
  );

  return { pageCount, activePage, goToPage };
}
