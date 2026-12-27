import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import type { NAV_ICONS } from '@/content/schemas/common';
import type { LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './NavDropdown.module.css';

export type NavIcon = (typeof NAV_ICONS)[number];

export interface NavDropdownItem extends LinkContent {
  /** Shown under the label in the mega menu. */
  description?: string;
  icon?: NavIcon;
}

export interface NavDropdownFeature {
  badge?: string;
  title: string;
  description: string;
  link: LinkContent;
}

export interface NavDropdownProps {
  label: string;
  items: NavDropdownItem[];
  /**
   * The yellow feature card of the design's "Activity" mega menu. With it the panel spans the
   * header (feature card + a grid of described links); without it, a plain list of links.
   */
  feature?: NavDropdownFeature;
  /** Shown before the label (e.g. the person icon of "Log in"). */
  icon?: ReactNode;
  /** Which edge the list lines up with. */
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Disclosure menu for the header ("Activity", "Log in"): a button with aria-expanded that shows
 * a list of links, or with `feature` the Activity mega menu (Figma 456:1442). Closes on Esc (focus back to the button), on a click outside, when focus
 * leaves it, and when the route changes.
 */
export function NavDropdown({
  label,
  items,
  feature,
  icon,
  align = 'start',
  className,
}: NavDropdownProps) {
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
  const close = () => {
    setOpen(false);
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
    <div ref={rootRef} className={cx(styles.root, className)} data-mega={Boolean(feature)}>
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
        <LinkLabel>{label}</LinkLabel>
        <Icon name="expand-more" size="lg" className={styles.chevron} />
      </button>
      {feature ? (
        // tabIndex -1: a click on the panel's text keeps focus inside, so it stays open.
        <div id={listId} className={styles.mega} hidden={!open} tabIndex={-1}>
          <div className={styles.feature}>
            {feature.badge ? <p className={styles.badge}>{feature.badge}</p> : null}
            <p className={styles.featureTitle}>{feature.title}</p>
            <p className={styles.featureText}>{feature.description}</p>
            <SmartLink href={feature.link.href} className={styles.featureLink} onClick={close}>
              <LinkLabel>{feature.link.label}</LinkLabel>
              <Icon name="arrow-forward" size="md" />
            </SmartLink>
          </div>
          <ul className={styles.cards}>
            {items.map((item) => (
              <li key={item.href}>
                <SmartLink
                  href={item.href}
                  className={cx('card-lift', styles.card)}
                  nav
                  onClick={close}
                >
                  {item.icon ? (
                    <span aria-hidden="true" className={styles.cardIcon} data-icon={item.icon} />
                  ) : null}
                  <span className={styles.cardTitle}>{item.label}</span>
                  {item.description ? (
                    <span className={styles.cardText}>{item.description}</span>
                  ) : null}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul id={listId} className={styles.list} data-align={align} hidden={!open}>
          {items.map((item) => (
            <li key={item.href}>
              <SmartLink href={item.href} className={styles.link} nav onClick={close}>
                {item.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
