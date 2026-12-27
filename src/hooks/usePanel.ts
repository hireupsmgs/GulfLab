import { useLocation, useNavigate, type To } from 'react-router';
import { PANEL_PARAM, PANELS, type Panel } from '@/config/constants';

/** Marks history entries this site added, so closing can go back instead of leaving the site. */
export const OPENED_IN_APP = { openedInApp: true } as const;

export const wasOpenedInApp = (state: unknown): boolean =>
  typeof state === 'object' && state !== null && 'openedInApp' in state;

function withPanel(search: string, panel: Panel | null): string {
  const params = new URLSearchParams(search);
  if (panel) params.set(PANEL_PARAM, panel);
  else params.delete(PANEL_PARAM);
  const query = params.toString();
  return query && `?${query}`;
}

/**
 * The full-screen panel over the page (quote form, contact form or chat). It lives in the URL ("?panel=quote"),
 * so the Back button closes it, it can be linked to, and it stays open when the language changes.
 */
export function usePanel() {
  const { pathname, search, ...location } = useLocation();
  const state: unknown = location.state;
  const navigate = useNavigate();
  const requested = new URLSearchParams(search).get(PANEL_PARAM);

  return {
    panel: PANELS.find((name) => name === requested) ?? null,
    linkTo: (panel: Panel): To => ({ pathname, search: withPanel(search, panel) }),
    close: () => {
      if (wasOpenedInApp(state)) void navigate(-1);
      else {
        void navigate(
          { pathname, search: withPanel(search, null) },
          { replace: true, preventScrollReset: true },
        );
      }
    },
  };
}
