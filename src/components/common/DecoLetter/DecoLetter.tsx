import type { CSSProperties } from 'react';
import { cx } from '@/utils/cx';
import styles from './DecoLetter.module.css';

export interface DecoLetterProps {
  /** One letter of "GULF LAB", drawn huge and faded behind a section. */
  letter: string;
  /** Gradient stops (top → bottom) and opacity, from the design. */
  from?: string;
  to?: string;
  opacity?: number;
  className?: string;
}

/**
 * The design's giant faded letters (Inter Black, 520px at 1920) behind sections. Purely
 * decorative: hidden from assistive technology and from pointer events. Position it with
 * className (the parent must be position: relative).
 */
export function DecoLetter({
  letter,
  from = '#efe0b0',
  to = '#6d6767',
  opacity = 0.3,
  className,
}: DecoLetterProps) {
  const style = {
    '--deco-from': from,
    '--deco-to': to,
    '--deco-opacity': opacity,
  } as CSSProperties;
  return (
    <span className={cx(styles.letter, className)} style={style} aria-hidden="true">
      {letter}
    </span>
  );
}
