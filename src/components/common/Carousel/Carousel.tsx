import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { fillTemplate } from '@/utils/fillTemplate';
import { useCarouselPages } from './useCarouselPages';
import styles from './Carousel.module.css';

/** Cards visible per view at each breakpoint; fractions leave a "peek" of the next card. */
export interface PerView {
  base?: number;
  sm?: number;
  lg?: number;
  xl?: number;
}

const DEFAULT_PER_VIEW: Required<PerView> = { base: 1.15, sm: 2.1, lg: 3, xl: 4 };

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

export interface CarouselProps {
  /** One element per slide (each is placed in its own list item). */
  slides: { id: string; content: ReactNode }[];
  /** Accessible name of the carousel region, e.g. "Latest news". */
  label: string;
  /** Labels from content: the dot group name and a per-dot template with {page}/{total}. */
  paginationLabel: string;
  pageLabelTemplate: string;
  perView?: PerView;
  className?: string;
}

/**
 * Swipeable card row (news, testimonials) on native CSS scroll-snap. No autoplay. Dots are
 * real buttons, one per page, and follow the scroll position; hidden when everything fits.
 */
export function Carousel({
  slides,
  label,
  paginationLabel,
  pageLabelTemplate,
  perView,
  className,
}: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const { pageCount, activePage, goToPage } = useCarouselPages(trackRef);
  // A scrolling track with nothing focusable inside (e.g. quote cards) must itself be
  // focusable, so keyboard users can scroll it with the arrow keys (WCAG 2.1.1).
  const [trackNeedsFocus, setTrackNeedsFocus] = useState(false);
  useEffect(() => {
    setTrackNeedsFocus(!trackRef.current?.querySelector(FOCUSABLE));
  }, [slides]);
  const views = { ...DEFAULT_PER_VIEW, ...perView };
  const viewVars = {
    '--per-view-base': views.base,
    '--per-view-sm': views.sm,
    '--per-view-lg': views.lg,
    '--per-view-xl': views.xl,
  } as CSSProperties;

  return (
    <section aria-label={label} className={cx(styles.carousel, className)} style={viewVars}>
      <ul
        ref={trackRef}
        className={styles.track}
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- WCAG 2.1.1: a scrollable region with no focusable content must be keyboard-reachable
        tabIndex={trackNeedsFocus ? 0 : undefined}
        aria-label={trackNeedsFocus ? label : undefined}
      >
        {slides.map((slide) => (
          <li key={slide.id} className={styles.slide}>
            {slide.content}
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <div role="group" aria-label={paginationLabel} className={styles.dots}>
          {Array.from({ length: pageCount }, (_, page) => (
            <button
              key={page}
              type="button"
              className={styles.dot}
              aria-label={fillTemplate(pageLabelTemplate, { page: page + 1, total: pageCount })}
              aria-current={page === activePage ? 'true' : undefined}
              onClick={() => {
                goToPage(page);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
