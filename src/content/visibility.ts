export type ContentStatus = 'published' | 'draft';

/**
 * Whether content with this status should render. Drafts (placeholder copy awaiting real
 * content) show only in development builds, so they can be reviewed but never go live.
 */
export function isVisible(status: ContentStatus, showDrafts: boolean = import.meta.env.DEV) {
  return status === 'published' || showDrafts;
}
