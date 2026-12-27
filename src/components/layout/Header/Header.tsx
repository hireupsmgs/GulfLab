import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ROUTES } from '@/app/routes';
import { SkipLink } from '@/components/common/SkipLink/SkipLink';
import { Container } from '@/components/layout/Container/Container';
import { stripLocale } from '@/config/localePath';
import { useContent } from '@/hooks/useContent';
import { HeaderBar } from './HeaderBar';
import { TopBar } from './TopBar';
import styles from './Header.module.css';

/** Same footprint as the real header so nothing shifts when content arrives. */
function HeaderSkeleton() {
  return (
    <header className={styles.header} aria-hidden="true" data-testid="header-skeleton">
      <span className={styles.skeletonTopBar} />
      <div className={styles.bar} data-solid="true">
        <Container className={styles.inner}>
          <span className={styles.skeletonLogo} />
        </Container>
      </div>
    </header>
  );
}

/** True once the page has scrolled a little, so the glass bar turns solid over the content. */
function useScrolledPastTop() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 48);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
    };
  }, []);
  return scrolled;
}

/**
 * Sticky header from the design: the dark top bar and, pinned with it, a full-width glass bar
 * that floats over the home hero and turns solid once scrolled (or on pages without a hero).
 */
export function Header() {
  const header = useContent('common.header');
  const a11y = useContent('common.a11y');
  const { pathname } = useLocation();
  const scrolled = useScrolledPastTop();

  if (!header.data || !a11y.data) return <HeaderSkeleton />;

  const { language, topBar } = header.data;
  const labels = a11y.data;
  const sitePath = stripLocale(pathname);
  const overHero = sitePath === ROUTES.home && !scrolled;

  // The design's search page has only the dark top bar, and its own Close button.
  if (sitePath === ROUTES.search) {
    return (
      <>
        <SkipLink label={labels.skipToContent} />
        <header className={styles.header} data-morph="header">
          <TopBar topBar={topBar} language={language} />
        </header>
      </>
    );
  }

  return (
    <>
      <SkipLink label={labels.skipToContent} />
      <header className={styles.header} data-morph="header">
        <TopBar topBar={topBar} language={language} />
        <HeaderBar solid={!overHero} />
      </header>
    </>
  );
}
