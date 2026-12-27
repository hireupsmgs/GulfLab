import type { z } from 'zod';
import type { commonContentSchema } from '@/content/schemas/common';
import type { homeContentSchema } from '@/content/schemas/home';
import type { pagesContentSchema } from '@/content/schemas/pages';
import type { enquiryTextSchema, toolsContentSchema } from '@/content/schemas/tools';
import type { contactItemSchema, imageSchema, linkSchema } from '@/content/schemas/primitives';

/**
 * Content types are inferred from the Zod schemas, so runtime validation and
 * compile-time types can never drift apart. `*Dto` = shape from JSON/API; no suffix = view model.
 */
export type LinkContent = z.infer<typeof linkSchema>;
export type ImageContent = z.infer<typeof imageSchema>;
export type ContactItem = z.infer<typeof contactItemSchema>;

export type CommonContentDto = z.infer<typeof commonContentSchema>;
/** Same shape as the DTO today; the mapper is the place to diverge if the API changes. */
export type CommonContent = CommonContentDto;

export type PagesContentDto = z.infer<typeof pagesContentSchema>;
export type PagesContent = PagesContentDto;
export type PageMeta = PagesContent['routes'][string];

export type ToolsContentDto = z.infer<typeof toolsContentSchema>;
export type ToolsContent = ToolsContentDto;
/** Text around the fields of the quote and contact forms. */
export type EnquiryTextContent = z.infer<typeof enquiryTextSchema>;

export type HomeContentDto = z.infer<typeof homeContentSchema>;
/** View model: draft sections are already removed for production by the mapper (null = hidden). */
export type HomeContent = Omit<HomeContentDto, 'awards' | 'testimonials' | 'faq'> & {
  awards: NonNullable<HomeContentDto['awards']> | null;
  testimonials: NonNullable<HomeContentDto['testimonials']> | null;
  faq: NonNullable<HomeContentDto['faq']> | null;
};
