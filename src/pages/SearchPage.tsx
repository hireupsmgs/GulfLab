import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '@/app/routes';
import { CloseButton } from '@/components/common/CloseButton/CloseButton';
import { ComingSoonButton } from '@/components/common/ComingSoonButton/ComingSoonButton';
import { Icon } from '@/components/common/Icon/Icon';
import { PageMeta } from '@/components/common/PageMeta/PageMeta';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { Container } from '@/components/layout/Container/Container';
import { withBase } from '@/config/basePath';
import { localizePath } from '@/config/localePath';
import { useContentNamespace } from '@/hooks/useContent';
import { wasOpenedInApp } from '@/hooks/usePanel';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useLocale } from '@/i18n/LocaleContext';
import { buildSearchIndex, searchSite, type SearchSort } from '@/search/siteSearch';
import { CtaSection } from '@/sections/home/CtaSection';
import { PageError, PageLoading } from './PageStates';
import { SearchResults } from './SearchResults';
import styles from './SearchPage.module.css';

const MAX_QUERY_LENGTH = 80;
/** The address bar follows the typing after this pause. */
const URL_DELAY_MS = 300;

/**
 * Site search ("MacBook Pro 16" - 9"): a large search field over the Doha skyline. Results appear
 * while typing, from the site's own content in the current language; nothing is sent anywhere.
 * The words and the sorting are kept in the URL ("/search?q=drilling&sort=date").
 */
export function SearchPage() {
  const page = usePageMeta('search');
  const tools = useContentNamespace('tools');
  const common = useContentNamespace('common');
  const pages = useContentNamespace('pages');
  const home = useContentNamespace('home');

  const locale = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH));
  const sort: SearchSort = params.get('sort') === 'date' ? 'date' : 'relevance';
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo(
    () =>
      common.data && pages.data && home.data
        ? buildSearchIndex({ common: common.data, pages: pages.data, home: home.data })
        : [],
    [common.data, pages.data, home.data],
  );
  const results = useMemo(() => searchSite(index, query, sort), [index, query, sort]);

  const updateUrl = (name: 'q' | 'sort', value: string) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true, preventScrollReset: true, state },
    );
  };

  const trimmed = query.trim();
  const urlQuery = params.get('q') ?? '';
  useEffect(() => {
    if (trimmed === urlQuery) return;
    const timer = setTimeout(() => {
      updateUrl('q', trimmed);
    }, URL_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  });

  const queries = [tools, common, pages, home];
  const isPending = page.isPending || queries.some((content) => content.isPending);

  // Ready to type as soon as the field is there.
  useEffect(() => {
    if (!isPending) inputRef.current?.focus({ preventScroll: true });
  }, [isPending]);

  if (isPending) return <PageLoading />;
  if (page.isError || !page.meta || !tools.data || !common.data || !pages.data || !home.data) {
    return (
      <PageError
        onRetry={() => {
          page.refetch();
          queries.forEach((content) => void content.refetch());
        }}
      />
    );
  }

  const { search: text, comingSoon } = tools.data;
  const hasQuery = trimmed !== '';

  return (
    <div className={styles.page} data-morph="search-page">
      <PageMeta meta={page.meta} noindex />
      <span className={styles.backdrop} aria-hidden="true">
        <img
          src={withBase('/images/gl-search-skyline-1920.webp')}
          srcSet={`${withBase('/images/gl-search-skyline-960.webp')} 960w, ${withBase('/images/gl-search-skyline-1920.webp')} 1920w`}
          sizes="100vw"
          alt=""
          width={1920}
          height={809}
          decoding="async"
        />
      </span>
      <h1 className="visually-hidden">{page.meta.heading}</h1>
      <CloseButton
        label={text.close}
        className={styles.close}
        onClick={() => {
          if (wasOpenedInApp(state)) void navigate(-1);
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- see SmartLink
          else void navigate(localizePath(ROUTES.home, locale), { viewTransition: true });
        }}
      />
      <Container className={styles.content} data-morph="search-content">
        <form
          role="search"
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            updateUrl('q', trimmed);
          }}
        >
          <button
            type="submit"
            className={styles.iconButton}
            aria-label={text.submit}
            data-morph="search-submit"
          >
            <Icon name="search" className={styles.searchIcon} />
          </button>
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            className={styles.input}
            value={query}
            placeholder={text.placeholder}
            aria-label={text.submit}
            autoComplete="off"
            maxLength={MAX_QUERY_LENGTH}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
          {query !== '' && (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={text.clear}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              <Icon name="close" size="xl" />
            </button>
          )}
          <ComingSoonButton label={text.voice} note={comingSoon} className={styles.mic}>
            <Icon name="mic" size="lg" />
          </ComingSoonButton>
        </form>

        <div role="group" aria-label={text.sortLabel} className={styles.sort}>
          {(['relevance', 'date'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={styles.sortButton}
              data-type={option}
              data-active={hasQuery && sort === option}
              aria-pressed={sort === option}
              onClick={() => {
                updateUrl('sort', option === 'date' ? 'date' : '');
              }}
            >
              <Icon name={option === 'date' ? 'calendar' : 'stream'} className={styles.sortIcon} />
              {option === 'date' ? text.byDate : text.byRelevance}
            </button>
          ))}
        </div>

        <p className="visually-hidden" role="status">
          {hasQuery && text.countTemplate.replace('{count}', String(results.length))}
        </p>
        {results.length > 0 && <SearchResults results={results} types={text.types} />}
        {hasQuery && results.length === 0 && (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>
              {text.emptyTemplate.replace('{query}', () => trimmed)}
            </h2>
            <p>{text.emptyHint}</p>
            <PanelLink panel="chat" className={styles.askChat}>
              {text.askChat}
              <Icon name="arrow-forward" size="md" />
            </PanelLink>
          </div>
        )}

        <span className={styles.watermark} aria-hidden="true" dir="ltr">
          {text.watermark}
        </span>
      </Container>
      <CtaSection cta={home.data.cta} />
    </div>
  );
}
