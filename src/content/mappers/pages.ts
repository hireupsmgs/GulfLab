import type { PagesContent, PagesContentDto } from '@/types/content';

/** Pages content needs no reshaping today; kept so every namespace has the same pipeline. */
export function mapPagesContent(dto: PagesContentDto): PagesContent {
  return dto;
}
