import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { SkipLink } from '@/components/common/SkipLink/SkipLink';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { Container } from '@/components/layout/Container/Container';
import { useContent } from '@/hooks/useContent';
import { cx } from '@/utils/cx';
import { DownloadLink, LoginLink } from './HeaderActionLinks';
import { LanguageToggle } from './LanguageToggle';
import { PrimaryNav } from './PrimaryNav';
import { SiteMenu } from './SiteMenu';
import { TopBar } from './TopBar';
import styles from './Header.module.css';

/** Logo width hint for srcset: ~160px on phones up to the design's 308px at 1920. */
const LOGO_SIZES = '(min-width: 120em) 308px, (min-width: 96em) 220px, 160px';

/** Same footprint as the real bar so nothing shifts when content arrives. */
function HeaderSkeleton() {
  return (
    <header className={styles.header} aria-hidden="true" data-testid="header-skeleton">
      <span className={styles.skeletonTopBar} />
      <Container className={cx(styles.container, styles.barRow)}>
        <div className={styles.bar}>
          <span className={styles.skeletonLogo} />
        </div>
      </Container>
    </header>
  );
}

/**
 * Sticky floating header. From 1280px: logo, inline nav, Customer Login, language toggle and
 * download. Below that: logo, language toggle and the menu button (the menu holds the rest).
 */
export function Header() {
  const header = useContent('common.header');
  const footer = useContent('common.footer');
  const a11y = useContent('common.a11y');

  if (!header.data || !footer.data || !a11y.data) return <HeaderSkeleton />;

  const { logo, nav, language, actions } = header.data;
  const barNav = nav.filter((link) => !link.menuOnly);
  const labels = a11y.data;

  return (
    <>
      <SkipLink label={labels.skipToContent} />
      <header className={styles.header}>
        <TopBar topBar={header.data.topBar} social={footer.data.social.links} />
        <Container className={cx(styles.container, styles.barRow)}>
          <div className={styles.bar}>
            <SmartLink href="/" className={styles.logo} aria-label={labels.homeLink}>
              <ContentImage image={logo} sizes={LOGO_SIZES} priority />
            </SmartLink>
            <PrimaryNav links={barNav} label={labels.primaryNav} className={styles.nav} />
            <div className={styles.actions}>
              <LoginLink link={actions.login} className={styles.wideOnly} />
              <LanguageToggle language={language} className={styles.language} />
              <DownloadLink link={actions.download} className={styles.wideOnly} />
              <SiteMenu
                nav={nav}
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
          </div>
        </Container>
      </header>
    </>
  );
}
