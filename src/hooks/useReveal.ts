import { useEffect, useRef, type RefObject } from 'react';

/**
 * Fades a block in and moves it up a little, once, when it is scrolled into view. The block is
 * only hidden by a temporary animation, and only while it is still below the window: without
 * JavaScript, on paper, or when less motion is preferred, it is simply there.
 */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      typeof IntersectionObserver !== 'function' ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      return;
    }

    let animation: Animation | undefined;
    const showNow = () => {
      observer.disconnect();
      animation?.cancel();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          observer.disconnect();
          animation?.play();
        } else if (!animation) {
          // Already in or above the window (e.g. going back to a place further down): leave it
          // alone. Blocks the browser hasn't laid out yet have no size and are further down.
          const { top, height } = entry.boundingClientRect;
          if (height > 0 && top < window.innerHeight) {
            observer.disconnect();
            return;
          }
          animation = element.animate(
            [
              { opacity: 0, translate: '0 1.25rem' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 450, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
          );
          animation.pause();
        }
      },
      // A little inside the window, so the movement can be seen.
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(element);
    window.addEventListener('beforeprint', showNow);
    return () => {
      window.removeEventListener('beforeprint', showNow);
      showNow();
    };
  }, []);

  return ref;
}
