import { cx } from '@/utils/cx';
import styles from './Watermark.module.css';

export interface WatermarkProps {
  text: string;
  className?: string;
}

/** Splits into user-perceived characters, so any script (e.g. Arabic later) splits safely. */
function toGraphemes(text: string): string[] {
  return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)).map(
    ({ segment }) => segment,
  );
}

/** Huge faint brand word spread across the footer. Decorative: hidden from assistive tech. */
export function Watermark({ text, className }: WatermarkProps) {
  return (
    <div aria-hidden="true" dir="ltr" className={cx(styles.watermark, className)}>
      {toGraphemes(text).map((letter, index) => (
        // Letters never reorder, so position is a stable key.
        <span key={`${String(index)}-${letter}`}>{letter}</span>
      ))}
    </div>
  );
}
