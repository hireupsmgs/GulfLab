import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import type { LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './NavDropdown.module.css';

export interface NavDropdownProps {
  label: string;
  items: LinkContent[];
  /** Shown before the label (e.g. the person icon of "Log in"). */
  icon?: ReactNode;
  /** Which edge the list lines up with. */
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Disclosure menu for the header ("Activity", "Log in"): a button with aria-expanded that shows
 * a list of links. Closes on Esc (focus back to the button), on a click outside, when focus
 * leaves it, and when the route changes.
 */
export function NavDropdown({ label, items, icon, align = 'start', className }: NavDropdownProps) {
  // Remembers the page it was opened on, so it is closed again after any route change.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const { pathname } = useLocation();
  const open = openOn === pathname;
  const setOpen = (value: boolean) => {
    setOpenOn(value ? pathname : null);
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root) return;
    const close = () => {
      setOpenOn(null);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.contains(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    };
    // Focus moving out of the dropdown (e.g. Tab past the last link) closes it.
    const onFocusOut = (event: FocusEvent) => {
      if (!(event.relatedTarget instanceof Node && root.contains(event.relatedTarget))) close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    root.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cx(styles.root, className)}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {icon}
        {label}
        <Icon name="expand-more" size="md" className={styles.chevron} />
      </button>
      <ul id={listId} className={styles.list} data-align={align} hidden={!open}>
        {items.map((item) => (
          <li key={item.href}>
            <SmartLink
              href={item.href}
              className={styles.link}
              nav
              onClick={() => {
                setOpen(false);
              }}
            >
              {item.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
