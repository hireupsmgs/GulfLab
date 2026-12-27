import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import type { Panel } from '@/config/constants';
import { OPENED_IN_APP, usePanel } from '@/hooks/usePanel';
import { usePreload } from '@/hooks/usePreload';

export interface PanelLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  panel: Panel;
  children: ReactNode;
}

/** Opens the quote form, the contact form or the chat over the current page, keeping its scroll position. */
export function PanelLink({ panel, children, ...rest }: PanelLinkProps) {
  const { linkTo } = usePanel();
  const preload = usePreload(panel);
  return (
    <Link
      to={linkTo(panel)}
      state={OPENED_IN_APP}
      preventScrollReset
      aria-haspopup="dialog"
      {...preload}
      {...rest}
    >
      {children}
    </Link>
  );
}
