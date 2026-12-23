import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ROUTES } from '@/app/routes';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { SkipLink } from '@/components/common/SkipLink/SkipLink';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from '@/components/layout/Container/Container';
import { stripLocale } from '@/config/localePath';
import { useContent } from '@/hooks/useContent';
import { OPENED_IN_APP } from '@/hooks/usePanel';
import { cx } from '@/utils/cx';
import { NavDropdown } from './NavDropdown';
import { PrimaryNav } from './PrimaryNav';
import { SiteMenu } from './SiteMenu';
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
 * From 1280px: logo, Activity and Who we are, Log in, search and Request a quote. Below that:
 * logo, search, Request a quote (from 768px) and the menu button (the menu holds every page).
 */
export function Header() {
  const header = useContent('common.header');
  const a11y = useContent('common.a11y');
  const { pathname } = useLocation();
  const scrolled = useScrolledPastTop();

  if (!header.data || !a11y.data) return <HeaderSkeleton />;

  const { logo, primary, login, search, quote, nav, language, actions, topBar } = header.data;
  const labels = a11y.data;
  const sitePath = stripLocale(pathname);
  const overHero = sitePath === ROUTES.home && !scrolled;

  // The design's search page has only the dark top bar, and its own Close button.
  if (sitePath === ROUTES.search) {
    return (
      <>
        <SkipLink label={labels.skipToContent} />
        <header className={styles.header}>
          <TopBar topBar={topBar} language={language} />
        </header>
      </>
    );
  }

  return (
    <>
      <SkipLink label={labels.skipToContent} />
      <header className={styles.header}>
        <TopBar topBar={topBar} language={language} />
        <div className={styles.bar} data-solid={!overHero} data-theme="dark">
          <Container className={styles.inner}>
            <SmartLink href="/" className={styles.logo} aria-label={labels.homeLink}>
              <ContentImage image={logo} sizes="(min-width: 120em) 357px, 240px" priority />
            </SmartLink>
            <PrimaryNav items={primary} label={labels.primaryNav} className={styles.nav} />
            <div className={styles.actions}>
              <NavDropdown
                label={login.label}
                items={login.items}
                align="end"
                className={cx(styles.login, styles.wideOnly)}
                icon={<Icon name="person" size="lg" />}
              />
              <SmartLink
                href={ROUTES.search}
                state={OPENED_IN_APP}
                viewTransition
                className={styles.search}
              >
                <Icon name="search" size="lg" />
                <VisuallyHidden>{search.label}</VisuallyHidden>
              </SmartLink>
              <PanelLink panel="quote" className={styles.quote}>
                {quote.label}
                <Icon name="arrow-forward" size="lg" className={styles.quoteArrow} />
              </PanelLink>
              <SiteMenu
                nav={nav}
                quoteLabel={quote.label}
                actions={actions}
                language={language}
                className={styles.narrowOnly}
                labels={{
                  menu: labels.menu,
                  open: labels.openMenu,
                  close: labels.closeMenu,
                }}
              />
            </div>
          </Container>
        </div>
      </header>
    </>
  );
}
