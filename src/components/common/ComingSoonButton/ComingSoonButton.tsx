import { useId, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './ComingSoonButton.module.css';

export interface ComingSoonButtonProps {
  children: ReactNode;
  /** Accessible name, for buttons that show only an icon. */
  label?: string;
  /** The "Coming soon" text. */
  note: string;
  className?: string;
}

/**
 * A control from the design whose service doesn't exist yet: focusable but disabled, with a
 * "Coming soon" note on hover and focus, so it never looks broken.
 */
export function ComingSoonButton({ children, label, note, className }: ComingSoonButtonProps) {
  const noteId = useId();
  return (
    <span className={styles.wrap}>
      <button
        type="button"
        className={cx(styles.button, className)}
        aria-label={label}
        aria-disabled="true"
        aria-describedby={noteId}
      >
        {children}
      </button>
      <span role="tooltip" id={noteId} className={styles.note}>
        {note}
      </span>
    </span>
  );
}
