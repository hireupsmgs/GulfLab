import type { PageKey } from '@/app/routes';
import { PageMeta } from '@/components/common/PageMeta/PageMeta';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Section } from '@/components/layout/Section/Section';
import { useContent } from '@/hooks/useContent';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PageError, PageLoading } from './PageStates';
import styles from './Page.module.css';

export interface PlaceholderPageProps {
  pageKey: PageKey;
}

/** "Coming soon" page for routes whose design isn't built yet. */
export function PlaceholderPage({ pageKey }: PlaceholderPageProps) {
  const { meta, isPending, isError, refetch } = usePageMeta(pageKey);
  const placeholder = useContent('pages.placeholder');

  if (isPending || placeholder.isPending) return <PageLoading />;
  if (isError || !meta || !placeholder.data) {
    return (
      <PageError
        onRetry={() => {
          refetch();
          void placeholder.refetch();
        }}
      />
    );
  }

  return (
    <>
      {/* Thin "coming soon" content: kept out of search results until the page is built. */}
      <PageMeta meta={meta} noindex />
      <Section variant="cream" labelledBy="page-title" className={styles.intro}>
        <h1 id="page-title" className={styles.title}>
          {meta.heading}
        </h1>
        <p className="text-lead">{placeholder.data.message}</p>
        <ul className={styles.actions}>
          {placeholder.data.links.map((link) => (
            <li key={link.href}>
              <SmartLink href={link.href} className={styles.action}>
                {link.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
