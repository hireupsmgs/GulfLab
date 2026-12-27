import { ROUTES } from '@/app/routes';
import { ContentImage } from '@/components/common/ContentImage/ContentImage';
import { Icon } from '@/components/common/Icon/Icon';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { SmartLink } from '@/components/common/SmartLink/SmartLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { Container } from '@/components/layout/Container/Container';
import { useContent } from '@/hooks/useContent';
import { OPENED_IN_APP } from '@/hooks/usePanel';
import { usePreload } from '@/hooks/usePreload';
import { cx } from '@/utils/cx';
import { NavDropdown } from './NavDropdown';
import { PrimaryNav } from './PrimaryNav';
import { SiteMenu } from './SiteMenu';
import styles from './Header.module.css';

export interface HeaderBarProps {
  /** Near-solid dark, for reading over any page; otherwise clear glass. */
  solid: boolean;
  /** A second copy inside a panel, where it takes no part in the search page's animation. */
  inPanel?: boolean;
  className?: string;
}

/**
 * The glass bar of the header.
 * From 1280px: logo, Activity and Who we are, Log in, search and Request a quote. Below that:
 * logo, search, Request a quote (from 768px) and the menu button (the menu holds every page).
 */
export function HeaderBar({ solid, inPanel = false, className }: HeaderBarProps) {
  const header = useContent('common.header');
  const a11y = useContent('common.a11y');
  const preloadSearch = usePreload('search');

  if (!header.data || !a11y.data) return null;

  const { logo, primary, login, search, quote, nav, language, actions } = header.data;
  const labels = a11y.data;

  return (
    <div className={cx(styles.bar, className)} data-solid={solid} data-theme="dark">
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
            data-morph={inPanel ? undefined : 'search'}
            {...preloadSearch}
            onClick={(event) => {
              // A second click while the page is already changing would open it twice.
              if (!inPanel && event.currentTarget.pathname === window.location.pathname) {
                event.preventDefault();
              }
            }}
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
  );
}
