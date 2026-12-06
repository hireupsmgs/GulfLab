import type { CommonContent, CommonContentDto } from '@/types/content';

const YEAR_TOKEN = '{year}';

/**
 * Maps the validated API/JSON shape (DTO) to what components render.
 * Today it only fills the `{year}` token; field renames between a future CMS and the UI
 * belong here so components never change when the backend does.
 */
export function mapCommonContent(dto: CommonContentDto, now: Date = new Date()): CommonContent {
  const { bottomBar } = dto.footer;
  return {
    ...dto,
    footer: {
      ...dto.footer,
      bottomBar: {
        ...bottomBar,
        copyright: bottomBar.copyright.replaceAll(YEAR_TOKEN, String(now.getFullYear())),
      },
    },
  };
}
