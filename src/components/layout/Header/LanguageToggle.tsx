import { Fragment, useId } from 'react';
import { LOCALE_DIRECTION } from '@/config/constants';
import { env } from '@/config/env';
import type { CommonContent } from '@/types/content';
import { cx } from '@/utils/cx';
import styles from './LanguageToggle.module.css';

export interface LanguageToggleProps {
  language: CommonContent['header']['language'];
  /** 'bar' = compact header style; 'menu' = larger, inside the site menu. */
  variant?: 'bar' | 'menu';
  className?: string;
}

/**
 * The design's pill: "En" in a filled circle, then "عربي". The current language is marked with aria-current; languages not yet
 * available stay focusable (so keyboard users can discover them) but are aria-disabled and
 * announce the "Coming soon" note. Switching arrives with the Arabic content.
 */
export function LanguageToggle({ language, variant = 'bar', className }: LanguageToggleProps) {
  const tooltipId = useId();
  const current = env.defaultLocale;

  return (
    <div
      role="group"
      aria-label={language.label}
      className={cx(styles.toggle, styles[variant], className)}
    >
      {language.options.map((option) => (
        <Fragment key={option.locale}>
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
