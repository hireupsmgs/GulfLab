/** Background treatments available to Section (see Section.module.css). */
export const SECTION_VARIANTS = [
  'plain',
  'cream',
  'tint',
  'grey',
  'brand',
  'testimonials',
  'dark',
  /* Redesign (frame 350:108) */
  'mission',
  'greyTopo',
  'charcoal',
] as const;

export type SectionVariant = (typeof SECTION_VARIANTS)[number];
