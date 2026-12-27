import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import type { CommonContent, LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import { DownloadLink, LoginLink } from './HeaderActionLinks';
import { LanguageToggle } from './LanguageToggle';
import styles from './SiteMenu.module.css';

export interface SiteMenuProps {
  nav: LinkContent[];
  /** Shows "Request a quote" in the menu: the bar has no room for it on phones. */
  quoteLabel?: string;
  /** Customer Login and download: shown in the menu because the bar hides them below 1280px. */
  actions?: CommonContent['header']['actions'];
  language: CommonContent['header']['language'];
  labels: { menu: string; open: string; close: string };
  /** Applied to the trigger button. */
  className?: string;
}

/**
 * Grid button + modal menu built on native <dialog>: the browser traps focus, makes the page
 * inert and closes on Esc. Also closes on backdrop click and link selection; focus returns
 * to the trigger.
 */
export function SiteMenu({ nav, quoteLabel, actions, language, labels, className }: SiteMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dialogId = useId();

  const close = () => dialogRef.current?.close();
  const { pathname } = useLocation();

  // Close if the route changes while open (e.g. browser back/forward).
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Clicks on the ::backdrop target the <dialog> itself; clicks inside hit the panel.
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    const onClose = () => {
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    dialog.addEventListener('click', onBackdropClick);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('click', onBackdropClick);
      dialog.removeEventListener('close', onClose);
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={cx(styles.trigger, className)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        onClick={() => {
          dialogRef.current?.showModal();
          setIsOpen(true);
        }}
      >
        <Icon name="menu-grid" size="lg" />
        <VisuallyHidden>{labels.open}</VisuallyHidden>
      </button>

      <dialog ref={dialogRef} id={dialogId} aria-label={labels.menu} className={styles.dialog}>
        <div className={styles.panel}>
          <button type="button" className={styles.close} onClick={close}>
            <Icon name="close" size="lg" />
            <VisuallyHidden>{labels.close}</VisuallyHidden>
          </button>
          {/* Named after the menu, so it never duplicates the header's "Main" navigation. */}
          <nav aria-label={labels.menu}>
            <ul className={styles.list}>
              {nav.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href} className={styles.link} onClick={close} nav>
                    <LinkLabel>{link.label}</LinkLabel>
                    <Icon name="arrow-forward" size="md" className={styles.arrow} />
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
          {quoteLabel && (
            <PanelLink panel="quote" className={styles.quote} onClick={close}>
              {quoteLabel}
              <Icon name="arrow-forward" size="lg" />
            </PanelLink>
          )}
          {actions && (
            <div className={styles.actions}>
              <LoginLink link={actions.login} variant="menu" onClick={close} />
              <DownloadLink link={actions.download} variant="menu" onClick={close} />
            </div>
          )}
          <LanguageToggle language={language} variant="menu" className={styles.language} />
        </div>
      </dialog>
    </>
  );
}
