import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { ROUTES } from '@/app/routes';
import { PanelLink } from '@/components/common/PanelLink/PanelLink';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { localizePath } from '@/config/localePath';
import { useContent } from '@/hooks/useContent';
import { useLocale } from '@/i18n/LocaleContext';
import { isExternalHref } from '@/utils/links';

export interface SmartLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel'
> {
  href: string;
  children: ReactNode;
  /** Navigation link: marks the current page with aria-current="page". */
  nav?: boolean;
  /** Router state for the new history entry (site paths only). */
  state?: unknown;
  /** Animate the page change (site paths only; see src/styles/motion.css). */
  viewTransition?: boolean;
}

const isSitePath = (href: string) => href.startsWith('/');

/**
 * The one link component for content links:
 * - site paths → client-side router links (no page reload) to the page in the current
 *   language; `nav` adds aria-current
 * - the contact page → the contact form, over the current page as in the design
 * - external https → new tab, rel="noopener noreferrer", announced to screen readers
 * - #anchors, tel:, mailto: → plain links
 */
export function SmartLink({
  href,
  children,
  nav = false,
  state,
  viewTransition,
  ...rest
}: SmartLinkProps) {
  const a11y = useContent('common.a11y');
  const locale = useLocale();

  if (href === ROUTES.contact) {
    return (
      <PanelLink panel="contact" {...rest}>
        {children}
      </PanelLink>
    );
  }

  if (isSitePath(href)) {
    const to = localizePath(href, locale);
    /*
     * React Router suggests React's <ViewTransition> instead of this option. That animates page
     * elements (a long page would shrink towards its middle, far off screen) and also runs on
     * background updates; this one animates just the visible window, only when asked.
     */
    /* eslint-disable @typescript-eslint/no-deprecated */
    return nav ? (
      <NavLink to={to} state={state} viewTransition={viewTransition} end {...rest}>
        {children}
      </NavLink>
    ) : (
      <Link to={to} state={state} viewTransition={viewTransition} {...rest}>
        {children}
      </Link>
    );
    /* eslint-enable @typescript-eslint/no-deprecated */
  }

  if (!isExternalHref(href)) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      {a11y.data && <VisuallyHidden>{` (${a11y.data.opensInNewTab})`}</VisuallyHidden>}
    </a>
  );
}
