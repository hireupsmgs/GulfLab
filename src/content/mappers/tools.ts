import type { ToolsContent, ToolsContentDto } from '@/types/content';

/** Needs no reshaping today; kept so every namespace has the same pipeline. */
export function mapToolsContent(dto: ToolsContentDto): ToolsContent {
  return dto;
}
