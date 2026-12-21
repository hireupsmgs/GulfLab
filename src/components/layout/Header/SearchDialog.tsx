import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '@/components/common/Icon/Icon';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import type { CommonContent, LinkContent } from '@/types/content';
import { cx } from '@/utils/cx';
import { filterPages } from './filterPages';
import styles from './SearchDialog.module.css';

export interface SearchDialogProps {
  search: CommonContent['header']['search'];
  /** Pages that can be found (every page of the site menu). */
  pages: LinkContent[];
  className?: string;
}

/**
 * The header's search button and a modal (native <dialog>) that finds site pages as the visitor
 * types. Runs in the browser over the site's own page list, so nothing is sent anywhere.
 */
export function SearchDialog({ search, pages, className }: SearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dialogId = useId();
  const resultsId = useId();
  const { pathname } = useLocation();
  const results = useMemo(() => filterPages(pages, query), [pages, query]);

  const close = () => dialogRef.current?.close();

  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    const onClose = () => {
      setIsOpen(false);
      setQuery('');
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
        <Icon name="search" size="md" />
        <VisuallyHidden>{search.label}</VisuallyHidden>
      </button>

      <dialog ref={dialogRef} id={dialogId} aria-label={search.label} className={styles.dialog}>
        <div className={styles.panel}>
          <form
            role="search"
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <Icon name="search" size="lg" className={styles.fieldIcon} />
            <input
              type="search"
              className={styles.input}
              value={query}
              placeholder={search.placeholder}
              aria-label={search.label}
              aria-controls={resultsId}
              autoComplete="off"
              maxLength={80}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
            />
            <button type="button" className={styles.close} onClick={close}>
              <Icon name="close" size="lg" />
              <VisuallyHidden>{search.close}</VisuallyHidden>
            </button>
          </form>
          <div id={resultsId} aria-live="polite">
            {results.length > 0 ? (
              <ul className={styles.results}>
                {results.map((page) => (
                  <li key={page.href}>
                    <SmartLink href={page.href} className={styles.result} onClick={close}>
                      {page.label}
                      <Icon name="arrow-forward" size="md" className={styles.arrow} />
                    </SmartLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>{search.empty.replace('{query}', query.trim())}</p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
