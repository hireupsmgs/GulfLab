import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { AppProviders } from '@/app/providers/AppProviders';
import { localeFromPath } from '@/config/localePath';
import { LocaleContext } from '@/i18n/LocaleContext';

interface Options extends Omit<RenderOptions, 'wrapper'> {
  /** Starting URL for the in-memory router (default "/"); "/ar…" renders in Arabic. */
  route?: string;
}

/** render() with the app's providers (fresh QueryClient per call) inside an in-memory router. */
export function renderWithProviders(ui: ReactElement, { route = '/', ...options }: Options = {}) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <AppProviders>
        <LocaleContext value={localeFromPath(route)}>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </LocaleContext>
      </AppProviders>
    );
  }
  return render(ui, { wrapper: Wrapper, ...options });
}
