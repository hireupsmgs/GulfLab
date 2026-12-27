import { useEffect, useRef, useState, type RefObject } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { PAGE_TOP_ID } from '@/config/constants';
import { cx } from '@/utils/cx';
import styles from './BackToTop.module.css';

export interface BackToTopProps {
  label: string;
  className?: string;
}

/** True while the page is scrolled down but the footer's own button isn't on screen yet. */
function useFloating(docked: RefObject<HTMLElement | null>): boolean {
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    const update = () => {
      const footerButton = docked.current;
      if (!footerButton) return;
      setFloating(
        window.scrollY > window.innerHeight / 2 &&
          footerButton.getBoundingClientRect().top >= window.innerHeight,
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [docked]);
  return floating;
}

/**
 * Plain link to the page-top anchor (the skip link): browsers scroll there and move focus to
 * it natively, with no JavaScript. Smooth scrolling comes from global CSS (reduced-motion aware).
 *
 * In the footer it is the design's button with its label. While scrolling above the footer the
 * same button floats over the chat emblem without the label; only one of the two shows at a time.
 */
export function BackToTop({ label, className }: BackToTopProps) {
  const docked = useRef<HTMLAnchorElement>(null);
  const floating = useFloating(docked);
  const square = (
    <span className={styles.square}>
      <Icon name="chevron-down" size="md" className={styles.chevron} />
    </span>
  );

  return (
    <>
      <a ref={docked} href={`#${PAGE_TOP_ID}`} className={cx(styles.link, className)}>
        {square}
        <LinkLabel className={styles.label}>{label}</LinkLabel>
      </a>
      {floating && (
        <a href={`#${PAGE_TOP_ID}`} aria-label={label} className={styles.floating}>
          {square}
        </a>
      )}
    </>
  );
}
