import { NOT_FOUND_KEY } from '@/app/routes';
import { PageMeta } from '@/components/common/PageMeta/PageMeta';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Section } from '@/components/layout/Section/Section';
import { useContent } from '@/hooks/useContent';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PageError, PageLoading } from './PageStates';
import styles from './Page.module.css';

/** Shown for any URL that doesn't match a route. */
export function NotFoundPage() {
  const { meta } = usePageMeta(NOT_FOUND_KEY);
  const notFound = useContent('common.notFound');

  if (notFound.isPending) return <PageLoading />;
  if (!notFound.data) return <PageError onRetry={() => void notFound.refetch()} />;

  const { title, message, cta } = notFound.data;
  return (
    <>
      {meta && <PageMeta meta={meta} noindex />}
      <Section labelledBy="not-found-title" className={styles.intro}>
        <h1 id="not-found-title" className={styles.title}>
          {title}
        </h1>
        <p className="text-lead">{message}</p>
        <ul className={styles.actions}>
          <li>
            <SmartLink href={cta.href} className={styles.action}>
              {cta.label}
            </SmartLink>
          </li>
        </ul>
      </Section>
    </>
  );
}
