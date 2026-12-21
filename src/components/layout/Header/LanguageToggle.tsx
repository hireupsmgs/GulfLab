import { Fragment, useId } from 'react';
import { LOCALE_DIRECTION } from '@/config/constants';
import { env } from '@/config/env';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './LanguageToggle.module.css';

export interface LanguageToggleProps {
  language: CommonContent['header']['language'];
  /** 'box' = the top bar's outlined "EN / عربي" box; 'menu' = larger, inside the site menu. */
  variant?: 'box' | 'menu';
  className?: string;
}

/**
 * The design's "EN / عربي" box: current language in bold white, the others in olive. The current language is marked with aria-current; languages not yet
 * available stay focusable (so keyboard users can discover them) but are aria-disabled and
 * announce the "Coming soon" note. Switching arrives with the Arabic content.
 */
export function LanguageToggle({ language, variant = 'box', className }: LanguageToggleProps) {
  const tooltipId = useId();
  const current = env.defaultLocale;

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
          {option.locale === current ? (
            <span aria-current="true" lang={option.locale} className={styles.current}>
              {option.label}
            </span>
          ) : (
            <span className={styles.pending}>
              <button
                type="button"
                className={styles.option}
                lang={option.locale}
                dir={LOCALE_DIRECTION[option.locale]}
                aria-disabled={option.available ? undefined : true}
                aria-describedby={option.available ? undefined : `${tooltipId}-${option.locale}`}
              >
                {option.label}
              </button>
              {!option.available && (
                <span
                  role="tooltip"
                  id={`${tooltipId}-${option.locale}`}
                  className={styles.tooltip}
                >
                  {language.comingSoon}
                </span>
              )}
            </span>
          )}
        </Fragment>
      ))}
    </div>
  );
}
