import { isVisible } from '@/content/visibility';
import type { HomeContent, HomeContentDto } from '@/types/content';

/** A draftable section, or null when it's missing (stripped/omitted) or a hidden draft. */
function visibleOrNull<T extends { status: 'published' | 'draft' }>(
  section: T | undefined,
  showDrafts: boolean,
): T | null {
  return section && isVisible(section.status, showDrafts) ? section : null;
}

/**
 * Removes draft sections (placeholder copy) unless drafts are allowed, so production never
 * renders them. Hidden or missing sections become `null`; the page simply skips them.
 */
export function mapHomeContent(
  dto: HomeContentDto,
  showDrafts: boolean = import.meta.env.DEV,
): HomeContent {
  return {
    ...dto,
    awards: visibleOrNull(dto.awards, showDrafts),
    testimonials: visibleOrNull(dto.testimonials, showDrafts),
    faq: visibleOrNull(dto.faq, showDrafts),
  };
}
