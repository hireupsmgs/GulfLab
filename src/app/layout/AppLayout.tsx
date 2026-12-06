import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { Footer } from '@/components/layout/Footer/Footer';
import { Header } from '@/components/layout/Header/Header';
import { MAIN_CONTENT_ID } from '@/config/constants';
import { PageLoading } from '@/pages/PageStates';
import { RouteFocus } from './RouteFocus';
import styles from './AppLayout.module.css';

/** Header, page content and footer shared by every route. */
function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <Footer />
    </>
  );
}

export function AppLayout() {
  return (
    <Shell>
      <Outlet />
      <ScrollRestoration />
      <RouteFocus />
    </Shell>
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
