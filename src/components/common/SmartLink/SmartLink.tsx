import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { VisuallyHidden } from '@/components/common/VisuallyHidden/VisuallyHidden';
import { useContent } from '@/hooks/useContent';
import { isExternalHref } from '@/utils/links';

export interface SmartLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel'
> {
  href: string;
  children: ReactNode;
  /** Navigation link: marks the current page with aria-current="page". */
  nav?: boolean;
}

const isSitePath = (href: string) => href.startsWith('/');

/**
 * The one link component for content links:
 * - site paths → client-side router links (no page reload); `nav` adds aria-current
 * - external https → new tab, rel="noopener noreferrer", announced to screen readers
 * - #anchors, tel:, mailto: → plain links
 */
export function SmartLink({ href, children, nav = false, ...rest }: SmartLinkProps) {
  const a11y = useContent('common.a11y');

  if (isSitePath(href)) {
    return nav ? (
      <NavLink to={href} end {...rest}>
        {children}
      </NavLink>
    ) : (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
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
