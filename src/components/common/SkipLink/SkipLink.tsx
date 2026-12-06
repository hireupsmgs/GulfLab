import { MAIN_CONTENT_ID, PAGE_TOP_ID } from '@/config/constants';

export interface SkipLinkProps {
  label: string;
}

/**
 * First focusable element on the page; jumps keyboard users past the header to <main>.
 * It also carries the page-top id, so "Go to top" moves focus here (not just the scroll).
 */
export function SkipLink({ label }: SkipLinkProps) {
  return (
    <a id={PAGE_TOP_ID} className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
      {label}
    </a>
  );
}
