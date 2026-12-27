import { useQueryClient } from '@tanstack/react-query';
import { Fragment, useId, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { LOCALE_DIRECTION, type Locale } from '@/config/constants';
import { localizePath } from '@/config/localePath';
import { loadContent } from '@/content/prefetch';
import type { ContentNamespace } from '@/content/registry';
import { useLocale } from '@/i18n/LocaleContext';
import { storeLocale } from '@/i18n/localeStorage';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './LanguageToggle.module.css';

export interface LanguageToggleProps {
  language: CommonContent['header']['language'];
  /** 'box' = the top bar's outlined "EN / عربي" box; 'menu' = larger, inside the site menu. */
  variant?: 'box' | 'menu';
  className?: string;
}

const ALL_CONTENT: readonly ContentNamespace[] = ['common', 'pages', 'home', 'tools'];

/** Longest wait for the new language's text before switching anyway (a skeleton then shows). */
const MAX_WAIT_MS = 1500;

/**
 * The design's "EN / عربي" box: current language in bold white, the other in olive. Each option
 * is a real link to the same page in that language (search engines follow it, and it opens in a
 * new tab like any link). A plain click loads the text first, then swaps the page in place,
 * keeping the scroll position. Languages marked unavailable in the content stay focusable but
 * disabled, with a "Coming soon" note.
 */
export function LanguageToggle({ language, variant = 'box', className }: LanguageToggleProps) {
  const tooltipId = useId();
  const current = useLocale();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const switchTo = async (event: MouseEvent, locale: Locale) => {
    storeLocale(locale);
    // New tab or window: let the browser follow the link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (locale === current) return;

    await Promise.race([
      loadContent(queryClient, ALL_CONTENT, locale),
      new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS)),
    ]);
    await navigate(localizePath(pathname, locale) + search, { preventScrollReset: true });
  };

  return (
    <div
      role="group"
      aria-label={language.label}
      className={cx(styles.toggle, styles[variant], className)}
    >
      {language.options.map((option, index) => (
        <Fragment key={option.locale}>
          {index > 0 && (
            <span className={styles.separator} aria-hidden="true">
              /
            </span>
          )}
          {option.available ? (
            <Link
              to={localizePath(pathname, option.locale) + search}
              hrefLang={option.locale}
              lang={option.locale}
              dir={LOCALE_DIRECTION[option.locale]}
              aria-current={option.locale === current ? 'true' : undefined}
              className={styles.option}
              onClick={(event) => {
                void switchTo(event, option.locale);
              }}
            >
              <LinkLabel>{option.label}</LinkLabel>
            </Link>
          ) : (
            <span className={styles.pending}>
              <button
                type="button"
                className={styles.option}
                lang={option.locale}
                dir={LOCALE_DIRECTION[option.locale]}
                aria-disabled="true"
                aria-describedby={`${tooltipId}-${option.locale}`}
              >
                {option.label}
              </button>
              <span role="tooltip" id={`${tooltipId}-${option.locale}`} className={styles.tooltip}>
                {language.comingSoon}
              </span>
            </span>
          )}
        </Fragment>
      ))}
    </div>
  );
}
