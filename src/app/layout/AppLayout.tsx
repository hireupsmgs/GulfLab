import { Fragment, type ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { FloatingChat } from '@/components/layout/FloatingChat/FloatingChat';
import { Footer } from '@/components/layout/Footer/Footer';
import { Header } from '@/components/layout/Header/Header';
import { PanelHost } from '@/components/panels/PanelHost';
import { MAIN_CONTENT_ID } from '@/config/constants';
import { useLocale } from '@/i18n/LocaleContext';
import { PageLoading } from '@/pages/PageStates';
import { RouteFocus } from './RouteFocus';
import styles from './AppLayout.module.css';

/** Header, page content, footer and the chat button shared by every route. */
function Shell({ children }: { children: ReactNode }) {
  const locale = useLocale();
  return (
    <>
      <Header />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className={styles.main}>
        {/* A language switch restarts the page, so carousels begin at the right edge. */}
        <Fragment key={locale}>{children}</Fragment>
      </main>
      <Footer />
      <aside>
        <FloatingChat />
      </aside>
    </>
  );
}

export function AppLayout() {
  return (
    <>
      <Shell>
        <Outlet />
        <ScrollRestoration />
        <RouteFocus />
      </Shell>
      {/* Not in the loading fallback: it is replaced, and a half-filled form with it. */}
      <PanelHost />
    </>
  );
}

/** Shown on first load while the requested page's code chunk downloads. */
export function AppLayoutFallback() {
  return (
    <Shell>
      <PageLoading />
    </Shell>
  );
}
