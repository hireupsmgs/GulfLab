/** Background treatments available to Section (see Section.module.css). */
export const SECTION_VARIANTS = [
  'plain',
  'cream',
  'tint',
  'grey',
  'brand',
  'testimonials',
  'dark',
] as const;

export type SectionVariant = (typeof SECTION_VARIANTS)[number];
