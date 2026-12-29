import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { TopBar } from '@/components/layout/Header/TopBar';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './PanelDialog.module.css';

export interface PanelDialogProps {
  open: boolean;
  /** Accessible name of the dialog. */
  label: string;
  header: CommonContent['header'];
  /** Asked to close with Esc; the owner closes it by changing the URL. */
  onClose: () => void;
  /** Receives the focus when the dialog opens. */
  initialFocus: RefObject<HTMLElement | null>;
  /** Animates the change; called right after the dialog was opened or closed. */
  onToggled?: (dialog: HTMLElement, open: boolean) => void;
  children: ReactNode;
}

/**
 * A full-window modal under its own copy of the top bar, so the language can be switched while it
 * is open. Built on native <dialog>: the browser traps focus and makes the page behind it inert,
 * then returns the focus to where it was.
 */
export function PanelDialog({
  open,
  label,
  header,
  onClose,
  initialFocus,
  onToggled,
  children,
}: PanelDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === open) return;
    if (open) {
      dialog.showModal();
      // From the top, not where it was left last time.
      for (const part of layoutRef.current?.children ?? []) part.scrollTop = 0;
      initialFocus.current?.focus({ preventScroll: true });
    } else {
      dialog.close();
    }
    onToggled?.(dialog, open);
  }, [open, initialFocus, onToggled]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', onCancel);
    // Browsers close the dialog themselves on a repeated Esc; keep the URL in step.
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onClose);
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      className={cx(styles.dialog, onToggled && styles.morph)}
    >
      <div ref={layoutRef} className={styles.layout}>
        <TopBar topBar={header.topBar} language={header.language} />
        {children}
      </div>
    </dialog>
  );
}
