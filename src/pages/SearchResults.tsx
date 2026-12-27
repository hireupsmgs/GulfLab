import { Icon } from '@/components/common/Icon/Icon';
import { LinkLabel } from '@/components/common/LinkLabel/LinkLabel';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { LOCALE_FORMAT } from '@/config/constants';
import { useLocale } from '@/i18n/LocaleContext';
import type { SearchEntry } from '@/search/siteSearch';
import type { ToolsContent } from '@/types/content';
import { formatDate } from '@/utils/formatDate';
import styles from './SearchPage.module.css';

export interface SearchResultsProps {
  results: SearchEntry[];
  types: ToolsContent['search']['types'];
}

/** The found pages, services, news and awards. */
export function SearchResults({ results, types }: SearchResultsProps) {
  const locale = useLocale();
  return (
    <ul className={styles.results}>
      {results.map(({ id, type, title, description, href, date, source }) => (
        <li key={`${type}-${id}`}>
          <SmartLink href={href} className={styles.result}>
            <span className={styles.tag}>{types[type]}</span>{' '}
            <span className={styles.resultText}>
              <LinkLabel className={styles.resultTitle}>{title}</LinkLabel>{' '}
              {date && (
                <span className={styles.resultMeta}>
                  {[formatDate(date, LOCALE_FORMAT[locale]), source].filter(Boolean).join(' | ')}
                </span>
              )}
              {description && <span className={styles.resultDescription}>{description}</span>}
            </span>
            <Icon name="arrow-forward" size="lg" className={styles.resultArrow} />
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}
